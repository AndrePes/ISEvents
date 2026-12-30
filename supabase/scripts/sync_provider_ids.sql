-- ISEvents | Einmalige Korrektur im Supabase SQL Editor (als postgres).
-- Benötigt die Tabellen Provider, EquipmentServices und ProviderRequests.
-- 1. Das ganze Skript unverändert ausführen. Es zeigt nur die Vorschau.
-- 2. Kontoinhaber unabhängig prüfen. Die Kontaktadresse ist frei änderbar!
-- 3. Vor dem Schreiben Backup prüfen, neue Anfragen kurz pausieren und die
--    Azure-Warteschlange abarbeiten lassen. Sie kann noch alte IDs enthalten.
-- 4. Nur die geprüften Zeilen aus "freigabe_sql" unten einfügen und das
--    ganze Skript erneut ausführen. Freigaben nicht ins Repository übernehmen.
-- Bei einem Abo-Limit-Fehler wird alles zurückgerollt. Betroffene Profile
-- separat prüfen und die übrigen Freigaben ohne diese Profile ausführen.

begin;
set local lock_timeout = '5s';
set local row_security = off; -- Bei unvollständiger Sicht durch RLS abbrechen.

create temporary table provider_freigabe (
  provider_id uuid primary key,
  auth_id uuid unique not null
) on commit drop;

-- HIER die geprüften INSERT-Zeilen aus der Vorschau einfügen.

do $$
begin
  if exists (select from pg_temp.provider_freigabe) then
    lock table public."Provider", public."EquipmentServices", public."ProviderRequests"
      in share row exclusive mode;
    perform u.id from auth.users u
      join pg_temp.provider_freigabe f on f.auth_id = u.id
      for share of u;
  end if;
end;
$$;

-- Beim zweiten Lauf alle Kriterien erneut prüfen. Bereits über ihre UUID
-- zugeordnete Profile bleiben auch bei abweichender Kontaktadresse erhalten.
create temporary table provider_vorschau on commit drop as
with profile as (
  select id, name, email, nullif(lower(trim(email)), '') as adresse,
         count(*) over (partition by lower(trim(email))) as anzahl
  from public."Provider"
), konten as (
  select id, email, email_confirmed_at, lower(trim(email)) as adresse,
         count(*) over (partition by lower(trim(email))) as anzahl
  from auth.users
  where deleted_at is null
), bestand as (
  select lower("providerId"::text) as id, count(*) as anzahl
  from public."EquipmentServices"
  group by 1
)
select p.id as provider_id, u.id as auth_id, p.name, p.email as kontakt, u.email as login,
       coalesce(b.anzahl, 0) as angebote,
       (select count(*) from public."ProviderRequests" r
        where r.provider_id = p.id) as anfragen,
       case
         when a.id is not null then 'Bisherige ID gehört bereits zu einem Auth-Konto'
         when u.id is null then 'Kein passendes Auth-Konto'
         when p.anzahl > 1 or u.anzahl > 1 then 'E-Mail nicht eindeutig'
         when u.email_confirmed_at is null then 'E-Mail noch nicht bestätigt'
         when exists (select from public."Provider" z where z.id = u.id)
           then 'Ziel-ID bereits belegt'
         when ziel.id is not null
           or exists (select from public."ProviderRequests" r where r.provider_id = u.id)
           then 'Ziel-ID hat bereits Angebote oder Anfragen'
       end as sperrgrund
from profile p
left join auth.users a on a.id = p.id
left join konten u on u.adresse = p.adresse
left join bestand b on b.id = p.id::text
left join bestand ziel on ziel.id = u.id::text
where a.id is null or u.id <> p.id;

do $$
begin
  if not exists (select from pg_temp.provider_freigabe) then return; end if;

  if exists (
    select from pg_temp.provider_freigabe f
    where not exists (
      select from pg_temp.provider_vorschau v
      where v.provider_id = f.provider_id and v.auth_id = f.auth_id and v.sperrgrund is null
    )
  ) then
    raise exception 'Ungültige oder veraltete Freigabe. Vorschau ohne Freigaben wiederholen.';
  end if;

  -- Ein gemeinsames Statement hält die Fremdschlüssel auch ohne ON UPDATE
  -- CASCADE ein. Keine Profile löschen, keine Trigger oder Constraints ändern.
  with geaendert as (
    update public."Provider" p set id = f.auth_id
    from pg_temp.provider_freigabe f where p.id = f.provider_id
    returning f.provider_id, p.id as auth_id
  ), angebote as (
    update public."EquipmentServices" e set "providerId" = g.auth_id
    from geaendert g where lower(e."providerId"::text) = g.provider_id::text
  )
  update public."ProviderRequests" r set provider_id = g.auth_id
  from geaendert g where r.provider_id = g.provider_id;

  if exists (
    select from pg_temp.provider_freigabe f
    join pg_temp.provider_vorschau v using (provider_id, auth_id)
    where not exists (select from public."Provider" p where p.id = f.auth_id)
       or exists (select from public."Provider" p where p.id = f.provider_id)
       or exists (select from public."EquipmentServices" e
                  where lower(e."providerId"::text) = f.provider_id::text)
       or exists (select from public."ProviderRequests" r where r.provider_id = f.provider_id)
       or v.angebote <> (select count(*) from public."EquipmentServices" e
                         where lower(e."providerId"::text) = f.auth_id::text)
       or v.anfragen <> (select count(*) from public."ProviderRequests" r
                         where r.provider_id = f.auth_id)
  ) then
    raise exception 'Nachprüfung fehlgeschlagen. Die Änderungen werden zurückgerollt.';
  end if;
end;
$$;

select v.name, v.kontakt, v.login, v.provider_id as bisherige_id, v.auth_id,
       v.angebote, v.anfragen,
       case when f.auth_id is not null then 'Synchronisiert'
            else coalesce(v.sperrgrund, 'Kontoinhaber prüfen') end as status,
       case when v.sperrgrund is null and f.auth_id is null then
         format('insert into pg_temp.provider_freigabe values (%L, %L);',
                v.provider_id, v.auth_id)
       end as freigabe_sql
from pg_temp.provider_vorschau v
left join pg_temp.provider_freigabe f using (provider_id, auth_id)
order by v.name, v.provider_id;

commit;
