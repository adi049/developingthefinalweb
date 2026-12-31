-- Managed By Luna — Phase 3: Luna AI + Telegram control center
-- ---------------------------------------------------------------------------
-- * chat_sessions / chat_messages: public website assistant + Telegram AI
--   conversations (kept separate by `channel`, never mixed).
-- * ai_settings: singleton (id = 1) owner-controlled assistant behaviour.
-- * ai_usage_logs: token/tool/latency accounting + failure monitoring.
-- * human_handoff_requests: visitors asking for a human.
-- * telegram_processed_updates: webhook idempotency (update_id primary key).
-- * telegram_action_confirmations: expiring, single-use confirmation tokens
--   for every destructive/publishing Telegram action.
-- * telegram_media_uploads: owner media sent via Telegram (draft workflow).
-- * telegram_notification_logs: delivery audit for owner notifications.
-- * ai_rate_attempts + consume_ai_rate_limit: DB-backed atomic rate limiting
--   for the public AI endpoint (same pattern as the enquiry limiter).
--
-- Access model (deliberate):
-- * Public/anon and non-admin authenticated roles get NO access to any of
--   these tables (explicit REVOKEs below — do not rely on defaults).
-- * Writes happen only server-side through the service-role client.
-- * The admin dashboard reads chat/settings/handoffs/usage through normal
--   authenticated sessions gated by is_admin() policies (no service role).
-- ---------------------------------------------------------------------------

-- ---------------------------------------------------------------------------
-- chat_sessions + chat_messages
-- ---------------------------------------------------------------------------
create table if not exists public.chat_sessions (
  id               uuid primary key default gen_random_uuid(),
  channel          text not null check (channel in ('web', 'telegram', 'admin_test')),
  visitor_id       text,
  telegram_user_id bigint,
  title            text,
  status           text not null default 'active' check (status in ('active', 'handed_off', 'closed')),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists idx_chat_sessions_visitor
  on public.chat_sessions (channel, visitor_id, updated_at desc);
create index if not exists idx_chat_sessions_telegram_user
  on public.chat_sessions (telegram_user_id, updated_at desc);

create table if not exists public.chat_messages (
  id         uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions (id) on delete cascade,
  role       text not null check (role in ('user', 'assistant', 'system', 'tool')),
  content    text not null default '',
  tool_name  text,
  created_at timestamptz not null default now()
);

create index if not exists idx_chat_messages_session_created
  on public.chat_messages (session_id, created_at);

-- ---------------------------------------------------------------------------
-- ai_settings (singleton)
-- ---------------------------------------------------------------------------
create table if not exists public.ai_settings (
  id              int primary key check (id = 1),
  enabled         boolean not null default true,
  welcome_message text not null default 'Hi, welcome to Managed By Luna. I''m Luna AI. What are you looking to build, improve or automate?',
  instructions    text not null default '',
  updated_by      uuid references auth.users (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

insert into public.ai_settings (id, enabled)
values (1, true)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- ai_usage_logs
-- ---------------------------------------------------------------------------
create table if not exists public.ai_usage_logs (
  id            uuid primary key default gen_random_uuid(),
  session_id    uuid references public.chat_sessions (id) on delete set null,
  source        text not null check (source in ('web', 'telegram', 'admin_test')),
  model         text not null default '',
  input_tokens  int,
  output_tokens int,
  total_tokens  int,
  tool_calls    int not null default 0,
  status        text not null check (status in ('success', 'error', 'rate_limited', 'disabled')),
  error_code    text,
  latency_ms    int,
  created_at    timestamptz not null default now()
);

create index if not exists idx_ai_usage_created on public.ai_usage_logs (created_at desc);
create index if not exists idx_ai_usage_source_created on public.ai_usage_logs (source, created_at desc);

-- ---------------------------------------------------------------------------
-- human_handoff_requests
-- ---------------------------------------------------------------------------
create table if not exists public.human_handoff_requests (
  id         uuid primary key default gen_random_uuid(),
  session_id uuid references public.chat_sessions (id) on delete set null,
  name       text not null check (char_length(name) between 2 and 120),
  contact    text not null check (char_length(contact) between 3 and 200),
  message    text not null default '' check (char_length(message) <= 2000),
  status     text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_handoff_status_created
  on public.human_handoff_requests (status, created_at desc);

-- ---------------------------------------------------------------------------
-- Telegram security/workflow tables (service-role only, no exceptions)
-- ---------------------------------------------------------------------------
create table if not exists public.telegram_processed_updates (
  update_id    bigint primary key,
  received_at  timestamptz not null default now()
);

create table if not exists public.telegram_action_confirmations (
  id            uuid primary key default gen_random_uuid(),
  token_hash    text not null unique,
  action_type   text not null check (action_type in (
                  'publish_media', 'publish_project', 'publish_gallery_item',
                  'delete_media', 'delete_project')),
  payload       jsonb not null default '{}'::jsonb,
  requested_by  bigint not null,
  expires_at    timestamptz not null,
  consumed_at   timestamptz,
  created_at    timestamptz not null default now()
);

create index if not exists idx_tg_confirmations_expiry
  on public.telegram_action_confirmations (expires_at)
  where consumed_at is null;

create table if not exists public.telegram_media_uploads (
  id                      uuid primary key default gen_random_uuid(),
  telegram_file_unique_id text not null unique,
  telegram_file_id        text not null,
  chat_id                 bigint not null,
  kind                    text not null check (kind in ('image', 'video')),
  mime_type               text,
  file_size               bigint,
  title                   text,
  category_label          text,
  description             text,
  media_asset_id          uuid references public.media_assets (id) on delete set null,
  status                  text not null default 'pending' check (status in (
                            'pending', 'awaiting_info', 'confirmed', 'published', 'cancelled', 'rejected')),
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

create index if not exists idx_tg_media_status_created
  on public.telegram_media_uploads (status, created_at desc);

create table if not exists public.telegram_notification_logs (
  id          uuid primary key default gen_random_uuid(),
  event_type  text not null,
  chat_id     bigint not null,
  success     boolean not null default false,
  error_code  text,
  created_at  timestamptz not null default now()
);

create index if not exists idx_tg_notification_created
  on public.telegram_notification_logs (created_at desc);

-- ---------------------------------------------------------------------------
-- AI rate limiting (atomic, DB-backed — mirrors consume_enquiry_rate_limit)
-- ---------------------------------------------------------------------------
create table if not exists public.ai_rate_attempts (
  id         uuid primary key default gen_random_uuid(),
  visitor_hash text not null check (char_length(visitor_hash) = 64),
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_attempts_hash_created
  on public.ai_rate_attempts (visitor_hash, created_at desc);
create index if not exists idx_ai_attempts_created
  on public.ai_rate_attempts (created_at);

create or replace function public.consume_ai_rate_limit(
  p_visitor_hash  text,
  p_minute_limit  integer default 10,
  p_hour_limit    integer default 120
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
  if p_visitor_hash is null or char_length(p_visitor_hash) <> 64 then
    raise exception 'invalid visitor hash';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('ai_rate:' || p_visitor_hash, 0));

  delete from public.ai_rate_attempts
  where created_at < v_now - interval '1 hour';

  insert into public.ai_rate_attempts (visitor_hash, created_at)
  values (p_visitor_hash, v_now);

  select
    count(*) filter (where created_at >= v_now - interval '1 minute'),
    count(*) filter (where created_at >= v_now - interval '1 hour')
  into v_minute_count, v_hour_count
  from public.ai_rate_attempts
  where visitor_hash = p_visitor_hash;

  return v_minute_count <= greatest(coalesce(p_minute_limit, 10), 0)
     and v_hour_count   <= greatest(coalesce(p_hour_limit, 120), 0);
end;
$$;

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
drop trigger if exists trg_chat_sessions_updated_at on public.chat_sessions;
create trigger trg_chat_sessions_updated_at
  before update on public.chat_sessions
  for each row execute function public.set_updated_at();

drop trigger if exists trg_ai_settings_updated_at on public.ai_settings;
create trigger trg_ai_settings_updated_at
  before update on public.ai_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_tg_media_uploads_updated_at on public.telegram_media_uploads;
create trigger trg_tg_media_uploads_updated_at
  before update on public.telegram_media_uploads
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS + privileges
-- ---------------------------------------------------------------------------
alter table public.chat_sessions               enable row level security;
alter table public.chat_messages               enable row level security;
alter table public.ai_settings                 enable row level security;
alter table public.ai_usage_logs               enable row level security;
alter table public.human_handoff_requests      enable row level security;
alter table public.telegram_processed_updates  enable row level security;
alter table public.telegram_action_confirmations enable row level security;
alter table public.telegram_media_uploads      enable row level security;
alter table public.telegram_notification_logs  enable row level security;
alter table public.ai_rate_attempts            enable row level security;

-- Default-deny for browser roles on every Phase 3 table first.
revoke all on table public.chat_sessions, public.chat_messages, public.ai_settings,
  public.ai_usage_logs, public.human_handoff_requests,
  public.telegram_processed_updates, public.telegram_action_confirmations,
  public.telegram_media_uploads, public.telegram_notification_logs,
  public.ai_rate_attempts
  from public, anon, authenticated;

-- Service role (server-side only) has full access.
grant all on table public.chat_sessions, public.chat_messages, public.ai_settings,
  public.ai_usage_logs, public.human_handoff_requests,
  public.telegram_processed_updates, public.telegram_action_confirmations,
  public.telegram_media_uploads, public.telegram_notification_logs,
  public.ai_rate_attempts
  to service_role;

-- Admin dashboard (authenticated sessions + RLS): read access where the
-- AI Manager needs it; ai_settings and handoffs are admin-writable.
grant select on table public.chat_sessions, public.chat_messages,
  public.ai_settings, public.ai_usage_logs, public.human_handoff_requests
  to authenticated;
grant update on table public.ai_settings, public.human_handoff_requests
  to authenticated;

drop policy if exists chat_sessions_admin_select on public.chat_sessions;
create policy chat_sessions_admin_select on public.chat_sessions
  for select to authenticated using (public.is_admin());

drop policy if exists chat_messages_admin_select on public.chat_messages;
create policy chat_messages_admin_select on public.chat_messages
  for select to authenticated using (public.is_admin());

drop policy if exists ai_settings_admin_select on public.ai_settings;
create policy ai_settings_admin_select on public.ai_settings
  for select to authenticated using (public.is_admin());

drop policy if exists ai_settings_admin_update on public.ai_settings;
create policy ai_settings_admin_update on public.ai_settings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists ai_usage_admin_select on public.ai_usage_logs;
create policy ai_usage_admin_select on public.ai_usage_logs
  for select to authenticated using (public.is_admin());

drop policy if exists handoff_admin_select on public.human_handoff_requests;
create policy handoff_admin_select on public.human_handoff_requests
  for select to authenticated using (public.is_admin());

drop policy if exists handoff_admin_update on public.human_handoff_requests;
create policy handoff_admin_update on public.human_handoff_requests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Telegram tables + rate attempts intentionally have NO policies for
-- anon/authenticated: only the SECURITY DEFINER rate function and the
-- service role can touch them.

revoke all on function public.consume_ai_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_ai_rate_limit(text, integer, integer) to service_role;
