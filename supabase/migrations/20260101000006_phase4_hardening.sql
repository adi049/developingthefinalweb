-- Managed By Luna — Phase 4 hardening: Telegram processing leases + global AI budget
-- ---------------------------------------------------------------------------
-- * telegram_processed_updates gains a processing lifecycle:
--   claim (atomic insert / lease reclaim) -> complete | fail(recorded).
--   Transient handler failures no longer permanently consume an update:
--   the webhook returns 503 and Telegram retries; reclaim is bounded by
--   p_max_attempts and by an expiring lease, so poison updates terminate
--   as 'exhausted' instead of firing forever, and a crashed worker's
--   in-flight update becomes reclaimable once its lease expires.
--   Existing Phase 3 rows predate the lifecycle and are backfilled to
--   status 'completed' (they were claimed AND handled under old semantics).
-- * ai_global_usage_daily + consume_ai_global_budget: one atomic counter
--   row per UTC day caps total Luna AI generations across ALL channels
--   (web visitor/IP + Telegram owner), bounding OpenAI spend even if a
--   per-identity limiter is circumvented.
-- Additive only. No existing records are modified besides the lifecycle
-- backfill above; nothing is deleted. Safe to re-run.
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- Telegram update processing lifecycle
-- ---------------------------------------------------------------------------
create table if not exists public.telegram_processed_updates (
  update_id    bigint primary key,
  received_at  timestamptz not null default now()
);

alter table public.telegram_processed_updates
  add column if not exists status          text not null default 'completed'
    check (status in ('processing', 'completed', 'failed')),
  add column if not exists attempts        integer not null default 1 check (attempts >= 1),
  add column if not exists lease_expires_at timestamptz,
  add column if not exists last_error      text,
  add column if not exists completed_at    timestamptz,
  add column if not exists updated_at      timestamptz not null default now();

create index if not exists idx_tg_updates_status_lease
  on public.telegram_processed_updates (status, lease_expires_at);

create or replace function public.claim_telegram_update(
  p_update_id     bigint,
  p_lease_seconds integer default 120,
  p_max_attempts  integer default 5
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now      timestamptz := clock_timestamp();
  v_lease    interval := make_interval(secs => greatest(coalesce(p_lease_seconds, 120), 1));
  v_max      integer := greatest(coalesce(p_max_attempts, 5), 1);
  v_inserted bigint;
  v_status   text;
  v_attempts integer;
  v_lease_to timestamptz;
begin
  if p_update_id is null then
    raise exception 'invalid update_id';
  end if;

  -- Fast path: first delivery wins the claim atomically.
  insert into public.telegram_processed_updates
    (update_id, received_at, status, attempts, lease_expires_at, updated_at)
  values
    (p_update_id, v_now, 'processing', 1, v_now + v_lease, v_now)
  on conflict (update_id) do nothing
  returning update_id into v_inserted;

  if v_inserted is not null then
    return 'claimed';
  end if;

  -- Row exists: serialize reclaim decisions under a row lock.
  select status, attempts, lease_expires_at
    into v_status, v_attempts, v_lease_to
  from public.telegram_processed_updates
  where update_id = p_update_id
  for update;

  if v_status = 'completed' then
    return 'completed';
  end if;

  if v_status = 'processing' and v_lease_to is not null and v_lease_to > v_now then
    return 'in_progress';
  end if;

  if v_attempts >= v_max then
    update public.telegram_processed_updates
       set status = 'failed',
           lease_expires_at = null,
           last_error = coalesce(last_error, 'max attempts exhausted'),
           updated_at = v_now
     where update_id = p_update_id;
    return 'exhausted';
  end if;

  -- Reclaim: failed previously, or processing lease expired (crashed worker).
  update public.telegram_processed_updates
     set status = 'processing',
         attempts = attempts + 1,
         lease_expires_at = v_now + v_lease,
         updated_at = v_now
   where update_id = p_update_id;

  return 'claimed';
end;
$$;

create or replace function public.complete_telegram_update(p_update_id bigint)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_now timestamptz := clock_timestamp();
begin
  update public.telegram_processed_updates
     set status = 'completed',
         completed_at = v_now,
         lease_expires_at = null,
         last_error = null,
         updated_at = v_now
   where update_id = p_update_id
     and status = 'processing';
  return found;
end;
$$;

create or replace function public.fail_telegram_update(
  p_update_id bigint,
  p_error     text default 'handler_error'
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.telegram_processed_updates
     set status = 'failed',
         lease_expires_at = null,
         last_error = left(coalesce(nullif(p_error, ''), 'handler_error'), 500),
         updated_at = clock_timestamp()
   where update_id = p_update_id
     and status = 'processing';
  return found;
end;
$$;

-- ---------------------------------------------------------------------------
-- Global AI usage budget (one atomic counter per UTC day)
-- ---------------------------------------------------------------------------
create table if not exists public.ai_global_usage_daily (
  day           date primary key,
  request_count integer not null default 0 check (request_count >= 0),
  updated_at    timestamptz not null default now()
);

alter table public.ai_global_usage_daily enable row level security;
-- No policies: service-role only (server-side AI routes).

create or replace function public.consume_ai_global_budget(
  p_daily_cap integer default 1000
)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := (now() at time zone 'utc')::date;
  v_count integer;
begin
  -- Opportunistic cleanup keeps the table to ~90 one-row days.
  delete from public.ai_global_usage_daily where day < v_today - 90;

  insert into public.ai_global_usage_daily (day, request_count)
  values (v_today, 0)
  on conflict (day) do nothing;

  update public.ai_global_usage_daily
     set request_count = request_count + 1,
         updated_at = clock_timestamp()
   where day = v_today
     and request_count < greatest(coalesce(p_daily_cap, 1000), 0)
  returning request_count into v_count;

  return v_count is not null;
end;
$$;

-- ---------------------------------------------------------------------------
-- Privileges: these RPCs are server-side only (service role). Browser roles
-- (anon/authenticated) must never execute them directly.
-- ---------------------------------------------------------------------------
revoke all on function public.claim_telegram_update(bigint, integer, integer) from public, anon, authenticated;
revoke all on function public.complete_telegram_update(bigint) from public, anon, authenticated;
revoke all on function public.fail_telegram_update(bigint, text) from public, anon, authenticated;
revoke all on function public.consume_ai_global_budget(integer) from public, anon, authenticated;

grant execute on function public.claim_telegram_update(bigint, integer, integer) to service_role;
grant execute on function public.complete_telegram_update(bigint) to service_role;
grant execute on function public.fail_telegram_update(bigint, text) to service_role;
grant execute on function public.consume_ai_global_budget(integer) to service_role;
