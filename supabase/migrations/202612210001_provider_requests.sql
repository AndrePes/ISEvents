begin;

-- Preserve the existing BookingRequests primary key type in each installation.
create table public."ProviderRequests" as
  select id as booking_request_id from public."BookingRequests" with no data;

alter table public."ProviderRequests"
  alter column booking_request_id set not null,
  add foreign key (booking_request_id) references public."BookingRequests"(id) on delete cascade,
  add column id uuid primary key default gen_random_uuid(),
  add column provider_id uuid not null references public."Provider"(id) on delete cascade,
  add column provider_name text not null,
  add column customer_name text not null,
  add column customer_email text not null,
  add column customer_phone text not null,
  add column date_from date not null,
  add column date_to date not null,
  add column offers jsonb not null,
  add column status text not null default 'pending'
    check (status in ('pending', 'accepting', 'accepted', 'declined')),
  add column created_at timestamptz not null default now(),
  add unique (booking_request_id, provider_id);

create index on public."ProviderRequests" (provider_id, created_at desc);
alter table public."ProviderRequests" enable row level security;
revoke all on public."ProviderRequests" from public, anon, authenticated;
grant select on public."ProviderRequests" to authenticated;
grant select, insert, update on public."ProviderRequests" to service_role;
create policy provider_reads_own_requests on public."ProviderRequests"
  for select to authenticated using (provider_id = (select auth.uid()));

commit;
