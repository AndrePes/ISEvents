begin;

create table public."SubscriptionPlans" (
  id text primary key,
  name text not null,
  audience text not null,
  monthly_price numeric(10, 2) not null check (monthly_price >= 0),
  yearly_price numeric(10, 2) check (yearly_price >= 0),
  max_offers integer check (max_offers >= 0),
  priority_support boolean not null default false,
  sort_order integer not null
);

comment on column public."SubscriptionPlans".yearly_price is 'EUR per year. NULL means no annual rate.';
comment on column public."SubscriptionPlans".max_offers is 'Visible catalog offers per provider. NULL means unlimited.';

insert into public."SubscriptionPlans"
  (id, name, audience, monthly_price, yearly_price, max_offers, priority_support, sort_order)
values
  ('starter', 'Starter', 'Gelegenheitsvermieter', 0.00, null, 5, false, 1),
  ('plus', 'Plus', 'Kleine Unternehmen', 4.90, 32.00, 20, false, 2),
  ('pro', 'Pro', 'Professionelle Vermieter', 9.90, 99.00, null, true, 3);

alter table public."SubscriptionPlans" enable row level security;
revoke all on public."SubscriptionPlans" from public, anon, authenticated;
grant select on public."SubscriptionPlans" to anon, authenticated;
grant select, insert, update, delete on public."SubscriptionPlans" to service_role;
create policy read_subscription_plans on public."SubscriptionPlans"
  for select to anon, authenticated using (true);

-- Existing providers keep all their listings, even if they exceed Starter.
alter table public."Provider"
  add column subscription_plan_id text not null default 'starter'
  references public."SubscriptionPlans"(id);

-- Keep existing profile permissions and registration upserts. Only administrators
-- and the backend can assign paid plans, even when clients write directly.
create function public.protect_provider_subscription()
returns trigger language plpgsql security invoker set search_path = ''
as $$
begin
  if current_user in ('anon', 'authenticated') and (
    (tg_op = 'INSERT' and new.subscription_plan_id <> 'starter') or
    (tg_op = 'UPDATE' and new.subscription_plan_id is distinct from old.subscription_plan_id)
  ) then
    raise exception 'Nur die Verwaltung kann das Abo ändern.' using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger protect_provider_subscription
  before insert or update on public."Provider"
  for each row execute function public.protect_provider_subscription();

create index equipment_services_visible_provider_idx
  on public."EquipmentServices" ("providerId") where visible is true;

create function public.check_catalog_offer_limit()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  offer_limit integer;
begin
  -- Editing an already visible listing consumes no additional slot.
  if tg_op = 'UPDATE' and old.visible is true
     and old."providerId" is not distinct from new."providerId" then
    return new;
  end if;

  -- Serialize publications for one provider. Count in a separate statement
  -- after acquiring the lock so concurrent commits are visible at READ COMMITTED.
  select plan.max_offers into offer_limit
    from public."Provider" p
    join public."SubscriptionPlans" plan on plan.id = p.subscription_plan_id
    where p.id = new."providerId"::uuid
    for no key update of p;

  if not found then
    raise exception 'Für dieses Angebot fehlt ein Anbieter mit gültigem Abo.' using errcode = '23503';
  end if;

  if offer_limit is not null and (
    select count(*) from public."EquipmentServices"
    where "providerId" = new."providerId" and visible is true
  ) > offer_limit then
    raise exception 'Das Abo-Limit ist erreicht. Blenden Sie ein anderes Angebot aus oder speichern Sie dieses Angebot ausgeblendet.'
      using errcode = '23514';
  end if;
  return new;
end;
$$;

revoke execute on function public.check_catalog_offer_limit() from public, anon, authenticated;
create trigger check_catalog_offer_limit
  after insert or update on public."EquipmentServices"
  for each row when (new.visible is true)
  execute function public.check_catalog_offer_limit();

commit;
