begin;
set local lock_timeout = '5s';

-- Provider is publicly readable. Keep evidence separate from profiles and editable Auth metadata.
create schema isevents_private;
revoke all on schema isevents_private from public, anon, authenticated;
grant usage on schema isevents_private to service_role;

create table isevents_private.legal_acceptances (
  id uuid primary key default gen_random_uuid(),
  provider_user_id uuid unique references auth.users(id) on delete cascade,
  booking_request_id uuid unique references public."BookingRequests"(id) on delete cascade,
  terms_version text not null,
  terms_accepted_at timestamptz not null default statement_timestamp(),
  privacy_version text not null,
  privacy_acknowledged_at timestamptz not null default statement_timestamp(),
  constraint one_legal_event check (num_nonnulls(provider_user_id, booking_request_id) = 1)
);

alter table isevents_private.legal_acceptances enable row level security;
revoke all on isevents_private.legal_acceptances from public, anon, authenticated, service_role;
grant insert (booking_request_id, terms_version, privacy_version)
  on isevents_private.legal_acceptances to service_role;

-- One checkbox, two explicit declarations. Require the versions actually displayed.
-- Change this validator in a new migration together with api/src/legalDocuments.ts.
create function isevents_private.check_legal_acceptance(p_acceptance jsonb)
returns void language plpgsql immutable security invoker set search_path = ''
as $$
begin
  if p_acceptance is distinct from jsonb_build_object(
    'termsAccepted', true, 'termsVersion', '2026-12-23-draft.1',
    'privacyAcknowledged', true, 'privacyVersion', '2026-12-23-draft.2'
  ) then
    raise exception 'Missing or outdated legal acceptance' using errcode = 'LA001';
  end if;
end;
$$;
revoke all on function isevents_private.check_legal_acceptance(jsonb) from public, anon, authenticated;
grant execute on function isevents_private.check_legal_acceptance(jsonb) to service_role;

-- Run in the same transaction as the existing isevents_provider_signup trigger.
-- Auth's database role needs no privileges on the private evidence table.
create function isevents_private.record_provider_acceptance()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  acceptance jsonb := new.raw_user_meta_data -> 'legal_acceptance';
begin
  perform isevents_private.check_legal_acceptance(acceptance);
  insert into isevents_private.legal_acceptances (provider_user_id, terms_version, privacy_version)
    values (new.id, acceptance ->> 'termsVersion', acceptance ->> 'privacyVersion');
  return new;
end;
$$;
revoke all on function isevents_private.record_provider_acceptance() from public, anon, authenticated, service_role;

create trigger isevents_provider_legal_acceptance
  after insert on auth.users for each row
  when (new.raw_user_meta_data ? 'provider_name')
  execute function isevents_private.record_provider_acceptance();

-- Called only by the backend after authentication and offer validation.
create function public.create_booking_request_with_acceptance(
  p_from timestamptz, p_to timestamptz, p_customer_id uuid, p_acceptance jsonb
) returns uuid language plpgsql security invoker set search_path = ''
as $$
declare
  booking_id uuid;
begin
  perform isevents_private.check_legal_acceptance(p_acceptance);
  insert into public."BookingRequests" (from_date, to_date, status, processing_status, customer_id)
    values (p_from, p_to, 'Open', 'Pending', p_customer_id)
    returning id into booking_id;
  insert into isevents_private.legal_acceptances (booking_request_id, terms_version, privacy_version)
    values (booking_id, p_acceptance ->> 'termsVersion', p_acceptance ->> 'privacyVersion');
  return booking_id;
end;
$$;
revoke all on function public.create_booking_request_with_acceptance(timestamptz, timestamptz, uuid, jsonb)
  from public, anon, authenticated;
grant execute on function public.create_booking_request_with_acceptance(timestamptz, timestamptz, uuid, jsonb)
  to service_role;
commit;
