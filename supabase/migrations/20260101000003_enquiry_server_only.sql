-- Managed By Luna — Phase 2 hardening: server-only enquiry writes
-- ---------------------------------------------------------------------------
-- * Removes anonymous direct INSERT access to public.inquiries.
-- * Enquiries are now written exclusively by the server-only enquiry route
--   through the privileged (service-role) client.
-- * Adds database-backed atomic rate limiting + opportunistic cleanup.
-- Admin dashboard access is unchanged: authenticated admins still operate
-- through normal sessions + RLS policies from migration 0001.
-- ---------------------------------------------------------------------------

-- 1. Anonymous users can no longer insert (or otherwise touch) inquiries.
drop policy if exists inquiries_anon_insert on public.inquiries;
revoke all on table public.inquiries from anon;
revoke insert, update, delete, truncate, references, trigger on table public.inquiries from anon;

-- 2. Rate-limit attempt log. Stores only a SHA-256 hash of the client IP,
--    never a raw address. RLS stays enabled with no policies for anon or
--    authenticated roles; only the SECURITY DEFINER functions below (and the
--    service role) can touch it.
create table if not exists public.enquiry_attempts (
  id         uuid primary key default gen_random_uuid(),
  ip_hash    text not null check (char_length(ip_hash) = 64),
  created_at timestamptz not null default now()
);

create index if not exists idx_enquiry_attempts_ip_created
  on public.enquiry_attempts (ip_hash, created_at desc);
create index if not exists idx_enquiry_attempts_created
  on public.enquiry_attempts (created_at);

alter table public.enquiry_attempts enable row level security;

revoke all on table public.enquiry_attempts from public, anon, authenticated;
grant select, insert, delete on table public.enquiry_attempts to service_role;

-- 3. Cleanup helper: deletes attempts older than the retention horizon.
--    Called by the consume function on every request (opportunistic cleanup)
--    and available to schedulers via the service role.
create or replace function public.cleanup_enquiry_attempts(
  p_older_than interval default interval '1 hour'
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_deleted integer := 0;
begin
  delete from public.enquiry_attempts
  where created_at < clock_timestamp() - coalesce(p_older_than, interval '1 hour');
  get diagnostics v_deleted = row_count;
  return v_deleted;
end;
$$;

revoke all on function public.cleanup_enquiry_attempts(interval) from public, anon, authenticated;
grant execute on function public.cleanup_enquiry_attempts(interval) to service_role;

-- 4. Atomic rate limiter.
--    A per-IP-hash transaction advisory lock serializes concurrent requests
--    from the same client, so the count-then-insert sequence cannot race.
--    The current attempt is recorded first; requests beyond the limit are
--    therefore still counted (matching the previous behaviour) and keep
--    returning "not allowed" until the window slides past.
create or replace function public.consume_enquiry_rate_limit(
  p_ip_hash        text,
  p_minute_limit   integer default 5,
  p_hour_limit     integer default 30
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now          timestamptz := clock_timestamp();
  v_minute_count integer := 0;
  v_hour_count   integer := 0;
begin
  if p_ip_hash is null or char_length(p_ip_hash) <> 64 then
    raise exception 'invalid ip hash';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('enquiry_rate:' || p_ip_hash, 0));

  -- Opportunistic cleanup of expired attempts (all clients).
  delete from public.enquiry_attempts
  where created_at < v_now - interval '1 hour';

  insert into public.enquiry_attempts (ip_hash, created_at)
  values (p_ip_hash, v_now);

  select
    count(*) filter (where created_at >= v_now - interval '1 minute'),
    count(*) filter (where created_at >= v_now - interval '1 hour')
  into v_minute_count, v_hour_count
  from public.enquiry_attempts
  where ip_hash = p_ip_hash;

  return v_minute_count <= greatest(coalesce(p_minute_limit, 5), 0)
     and v_hour_count   <= greatest(coalesce(p_hour_limit, 30), 0);
end;
$$;

revoke all on function public.consume_enquiry_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_enquiry_rate_limit(text, integer, integer) to service_role;
