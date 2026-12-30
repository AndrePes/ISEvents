-- ISEvents: Doppelte Profilanlage beim Signup (23505, Provider_pkey).
-- Das gesamte Skript im Supabase SQL Editor ausführen.
-- Die bisherige Funktion und alle bestehenden Datensätze bleiben erhalten.
begin;
set local lock_timeout = '5s';

do $$
begin
  -- tgtype = 5 entspricht AFTER INSERT FOR EACH ROW.
  if not exists (
    select from pg_catalog.pg_trigger t
    where t.tgrelid = 'auth.users'::regclass
      and t.tgname = 'isevents_provider_signup'
      and t.tgfoid = 'public.isevents_create_provider()'::regprocedure
      and t.tgtype = 5 and t.tgenabled in ('O', 'A')
      and pg_get_triggerdef(t.oid) like '%provider_name%'
  ) then
    raise exception 'Aktiver Anbieter-Trigger mit provider_name-Bedingung fehlt. Keine Änderung.';
  end if;

  if exists (
    select from pg_catalog.pg_trigger t
    where t.tgrelid = 'auth.users'::regclass
      and t.tgname = 'create_provider_for_new_user'
      and (t.tgtype <> 5 or t.tgfoid is distinct from
           to_regprocedure('public.create_provider_for_new_user()'))
  ) then
    raise exception 'Der bisherige Trigger hat eine andere Funktion oder weitere Ereignisse. Keine Änderung.';
  end if;
end;
$$;

drop trigger if exists create_provider_for_new_user on auth.users;
commit;

-- Erwartet wird nur isevents_provider_signup, aktiv = true.
select tgname as trigger_name, tgenabled in ('O', 'A') as aktiv,
       pg_get_triggerdef(oid) as definition
from pg_catalog.pg_trigger
where tgrelid = 'auth.users'::regclass
  and tgname in ('create_provider_for_new_user', 'isevents_provider_signup');
