begin;

alter table public."SubscriptionPlans"
  add column max_photos_per_offer integer not null default 1 check (max_photos_per_offer > 0);
update public."SubscriptionPlans" set max_photos_per_offer = case id
  when 'pro' then 10 when 'plus' then 5 else 1 end;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('catalog-images', 'catalog-images', true, 2097152, array['image/webp']);

-- NULL sortOrder reserves an upload without changing the displayed gallery.
-- The client cannot choose an object path, promote an upload or edit an active row.
create table public."EquipmentServiceImages" (
  id uuid primary key default gen_random_uuid(),
  "equipmentServiceId" bigint not null references public."EquipmentServices"(id) on delete cascade,
  "providerId" uuid not null default auth.uid(),
  "storagePath" text generated always as
    ("providerId"::text || '/' || "equipmentServiceId"::text || '/' || id::text) stored unique,
  "sortOrder" integer check ("sortOrder" >= 0),
  "isCover" boolean generated always as (coalesce("sortOrder" = 0, false)) stored,
  created_at timestamptz not null default now(),
  unique ("equipmentServiceId", "sortOrder") deferrable initially deferred
);
alter table public."EquipmentServiceImages" enable row level security;
revoke all on public."EquipmentServiceImages" from public, anon, authenticated;
grant select on public."EquipmentServiceImages" to anon, authenticated;
grant insert ("equipmentServiceId"), delete on public."EquipmentServiceImages" to authenticated;
grant all on public."EquipmentServiceImages" to service_role;
create policy read_catalog_photos on public."EquipmentServiceImages" for select to anon, authenticated
  using ("providerId" = (select auth.uid()) or ("sortOrder" is not null and exists (
    select 1 from public."EquipmentServices" e where e.id = "equipmentServiceId" and e.visible
  )));
create policy reserve_catalog_photos on public."EquipmentServiceImages" for insert to authenticated
  with check ("providerId" = (select auth.uid()) and "sortOrder" is null and exists (
    select 1 from public."EquipmentServices" e where e.id = "equipmentServiceId" and e."providerId" = (select auth.uid())
  ));
create policy cancel_catalog_photos on public."EquipmentServiceImages" for delete to authenticated
  using ("providerId" = (select auth.uid()) and "sortOrder" is null);

create schema if not exists private;
grant usage on schema private to authenticated;

-- One bounded staging set allows replacement even at the Starter limit.
create function private.check_photo_reservation() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  capacity integer;
begin
  select s.max_photos_per_offer into capacity
    from public."EquipmentServices" e join public."Provider" p on p.id = e."providerId"
    join public."SubscriptionPlans" s on s.id = p.subscription_plan_id
    where e.id = new."equipmentServiceId" and p.id = auth.uid()
    for no key update of e;
  if capacity is null or (select count(*) from public."EquipmentServiceImages"
    where "equipmentServiceId" = new."equipmentServiceId" and "sortOrder" is null
      and created_at > now() - interval '1 hour') >= capacity then
    raise exception 'Fotolimit erreicht oder ein anderer Upload läuft.' using errcode = '23514';
  end if;
  return new;
end;
$$;
create trigger check_photo_reservation before insert on public."EquipmentServiceImages"
  for each row execute function private.check_photo_reservation();
revoke execute on function private.check_photo_reservation from public, anon, authenticated;

create policy upload_catalog_variants on storage.objects for insert to authenticated
  with check (bucket_id = 'catalog-images' and exists (
    select 1 from public."EquipmentServiceImages" i
    where i."providerId" = (select auth.uid()) and i."sortOrder" is null
      and i.created_at > now() - interval '1 hour'
      and i."storagePath" = regexp_replace(objects.name, '-(thumbnail|medium|large)[.]webp$', '')
      and objects.name ~ '-(thumbnail|medium|large)[.]webp$'
  ));
create policy list_own_catalog_variants on storage.objects for select to authenticated
  using (bucket_id = 'catalog-images' and split_part(name, '/', 1) = (select auth.uid())::text);
-- Only unreferenced files may be removed, including after an offer was deleted.
create policy remove_catalog_variants on storage.objects for delete to authenticated
  using (bucket_id = 'catalog-images' and split_part(name, '/', 1) = (select auth.uid())::text
    and not exists (select 1 from public."EquipmentServiceImages" i
      where i."storagePath" = regexp_replace(objects.name, '-(thumbnail|medium|large)[.]webp$', '')));

-- Lock the offer before comparing the old order. Concurrent editors cannot
-- silently remove one another's uploads. Recheck the plan at publication.
create function private.commit_catalog_photos(offer_id bigint, previous_ids uuid[], photo_ids uuid[])
returns void language plpgsql security definer set search_path = '' as $$
declare
  capacity integer;
  current_ids uuid[];
begin
  select s.max_photos_per_offer into capacity from public."EquipmentServices" e
    join public."Provider" p on p.id = e."providerId"
    join public."SubscriptionPlans" s on s.id = p.subscription_plan_id
    where e.id = offer_id and p.id = auth.uid() for no key update of e, p;
  if capacity is null or photo_ids is null or coalesce(array_ndims(photo_ids), 1) <> 1 then
    raise exception 'Ungültiges Angebot.' using errcode = '42501';
  end if;

  perform 1 from public."EquipmentServiceImages" where "equipmentServiceId" = offer_id for update;
  current_ids := array(select id from public."EquipmentServiceImages"
    where "equipmentServiceId" = offer_id and "sortOrder" is not null order by "sortOrder");
  if current_ids is distinct from previous_ids then
    raise exception 'Die Fotos wurden zwischenzeitlich geändert. Bitte laden Sie die Seite neu.';
  end if;
  if cardinality(photo_ids) > capacity and not (photo_ids <@ current_ids) then
    raise exception 'Das Fotolimit Ihres Abos ist erreicht.' using errcode = '23514';
  end if;
  if cardinality(photo_ids) <> (
    select count(*) from public."EquipmentServiceImages" i
    where i."equipmentServiceId" = offer_id and i."providerId" = auth.uid() and i.id = any(photo_ids)
      and (i."sortOrder" is not null or (i.created_at > now() - interval '1 hour' and
        (select count(*) from storage.objects o where o.bucket_id = 'catalog-images'
          and o.name in (i."storagePath" || '-thumbnail.webp', i."storagePath" || '-medium.webp', i."storagePath" || '-large.webp')) = 3))
  ) then
    raise exception 'Fotos fehlen oder sind unvollständig. Bitte erneut hochladen.' using errcode = '23514';
  end if;
  delete from public."EquipmentServiceImages" where "equipmentServiceId" = offer_id
    and "sortOrder" is not null and not (id = any(photo_ids));
  update public."EquipmentServiceImages" set "sortOrder" = array_position(photo_ids, id) - 1
    where "equipmentServiceId" = offer_id and id = any(photo_ids);
end;
$$;
revoke execute on function private.commit_catalog_photos from public, anon;
grant execute on function private.commit_catalog_photos to authenticated;

-- Apply form fields and photo changes in one transaction under existing offer RLS.
create function public.save_catalog_offer(offer_id bigint, fields jsonb, previous_ids uuid[], photo_ids uuid[])
returns void language plpgsql security invoker set search_path = '' as $$
declare
  data public."EquipmentServices";
begin
  data := jsonb_populate_record(null::public."EquipmentServices", fields);
  update public."EquipmentServices" set name = data.name, category = data.category,
    subcategory = data.subcategory, description = data.description, price = data.price,
    "priceUnit" = data."priceUnit", "suitableFor" = data."suitableFor", highlights = data.highlights,
    "bookedDates" = data."bookedDates", visible = data.visible,
    "imageUrl" = case when cardinality(photo_ids) = 0 then data."imageUrl" end
    where id = offer_id and "providerId" = auth.uid();
  if not found then raise exception 'Angebot nicht gefunden.' using errcode = '42501'; end if;
  perform private.commit_catalog_photos(offer_id, previous_ids, photo_ids);
end;
$$;
revoke execute on function public.save_catalog_offer from public, anon;
grant execute on function public.save_catalog_offer to authenticated;
commit;
