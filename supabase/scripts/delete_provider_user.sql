-- ISEvents | Im Supabase SQL Editor als postgres immer komplett ausführen.
-- 1. Login-E-Mail eintragen und mit NULL als Bestätigung die Vorschau prüfen.
-- 2. Vor dem Löschen laufende Uploads und die Mail-Warteschlange abwarten.
--    Angezeigte Dateien im Storage-Dashboard prüfen und separat entfernen
--    oder ggf. übertragen. Niemals per SQL aus storage.objects löschen.
-- 3. NULL durch die geprüfte Auth-UUID in einfachen Anführungszeichen
--    ersetzen und erneut ausführen. Echte Kontodaten nicht einchecken.

begin isolation level repeatable read;
set local lock_timeout = '5s';
set local row_security = off;

create temporary table loeschvorschau on commit drop as
with eingabe as (
  select 'user@example.com'::text as login_email,
         null::uuid as bestaetigte_id
)
select u.id as auth_id, u.email as login_email, p.name as anbieter,
       e.bestaetigte_id,
       (select count(*) from public."EquipmentServices" a
        where a."providerId" = u.id) as angebote,
       (select count(*) from public."EquipmentServiceImages" i
        join public."EquipmentServices" a on a.id = i."equipmentServiceId"
        where a."providerId" = u.id) as bilddatensaetze,
       (select count(*) from public."ProviderRequests" r
        where r.provider_id = u.id) as anbieteranfragen,
       (select count(*) from isevents_private.legal_acceptances l
        where l.provider_user_id = u.id) as anbieterzustimmungen,
       (select count(*) from public."BookingRequests" b
        where b.customer_id = u.id) as bleibende_eigene_buchungsanfragen,
       array(
         select o.bucket_id || '/' || o.name from storage.objects o
         where o.owner_id = u.id::text or o.owner = u.id
            or (o.bucket_id = 'catalog-images' and split_part(o.name, '/', 1) = u.id::text)
         order by o.bucket_id, o.name
       ) as storage_dateien
from eingabe e
join auth.users u on lower(u.email) = lower(trim(e.login_email))
left join public."Provider" p on p.id = u.id;

do $$
declare
  ziel pg_temp.loeschvorschau%rowtype;
begin
  if (select count(*) from pg_temp.loeschvorschau) <> 1 then
    raise exception 'Kein eindeutiges Auth-Konto für diese Login-E-Mail gefunden.';
  end if;
  select * into strict ziel from pg_temp.loeschvorschau;
  if ziel.bestaetigte_id is null then return; end if;
  if ziel.bestaetigte_id <> ziel.auth_id then
    raise exception 'Die bestätigte UUID passt nicht zur Login-E-Mail.';
  end if;
  if cardinality(ziel.storage_dateien) > 0 then
    raise exception 'Zuerst die Storage-Dateien aus der Vorschau prüfen und bereinigen.';
  end if;

  -- Fremdschlüssel löschen Bildmetadaten, Anbieteranfragen und die
  -- Anbieterzustimmung mit. Buchungen behalten ihre übrigen Empfänger.
  delete from public."EquipmentServices" where "providerId" = ziel.auth_id;
  delete from public."Provider" where id = ziel.auth_id;
  -- Bei eigenen Kundenanfragen setzt ON DELETE SET NULL nur customer_id zurück.
  delete from auth.users where id = ziel.auth_id;
  if not found then raise exception 'Auth-Konto konnte nicht gelöscht werden.'; end if;
end;
$$;

select case when bestaetigte_id is null then 'Vorschau' else 'Gelöscht' end as status,
       auth_id, login_email, anbieter, angebote, bilddatensaetze, anbieteranfragen,
       anbieterzustimmungen, bleibende_eigene_buchungsanfragen, storage_dateien
from pg_temp.loeschvorschau;

commit;
