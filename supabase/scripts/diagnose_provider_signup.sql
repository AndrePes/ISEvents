-- Im Supabase SQL Editor ausführen. Nur lesend, ohne Benutzerdaten.
-- Zeigt alle eigenen INSERT-Trigger, auch deaktivierte. Die Spaltenliste
-- ist ein Hinweis für direkte INSERTs. Bei dynamischem SQL oder Hilfsfunktionen
-- die im Postgres-Log genannte Funktion im Dashboard prüfen.
with trigger_info as (
  select t.tgrelid::regclass as tabelle, t.tgname as trigger_name,
         t.tgenabled in ('O', 'A') as aktiv,
         case when t.tgtype & 2 = 2 then 'BEFORE' else 'AFTER' end as zeitpunkt,
         p.oid::regprocedure as funktion,
         case when p.prosecdef then pg_get_userbyid(p.proowner)
              else 'aufrufende Rolle' end as ausgefuehrt_als,
         (regexp_match(p.prosrc,
           'insert\s+into\s+(?:(?:"public"|public)\s*\.\s*)?"Provider"\s*\(([^)]+)\)', 'i'
         ))[1] as provider_spalten
  from pg_catalog.pg_trigger t
  join pg_catalog.pg_proc p on p.oid = t.tgfoid
  where t.tgrelid in ('auth.users'::regclass, 'public."Provider"'::regclass)
    and not t.tgisinternal and t.tgtype & 4 = 4
)
select *,
       case
         when not aktiv then 'Deaktiviert'
         when provider_spalten is not null
           and provider_spalten !~* '(^|,)\s*"?id"?\s*(,|$)'
           then 'INSERT ohne Provider.id prüfen'
         when tabelle = 'auth.users'::regclass and provider_spalten is not null
           and count(*) filter (where aktiv and provider_spalten is not null)
               over (partition by tabelle) > 1
           then 'Mehrere Trigger schreiben in Provider. Bedingungen prüfen.'
       end as hinweis
from trigger_info
order by tabelle, zeitpunkt desc, trigger_name;
