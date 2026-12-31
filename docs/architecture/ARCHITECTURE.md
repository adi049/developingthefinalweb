# Architecture — Managed By Luna (Phases 1–3)

## Layers

```text
Browser (public site + admin dashboard)
  │  publishable key + RLS · admin cookie sessions
  ▼
Next.js server (App Router route handlers + server actions)
  ├─ /api/enquiry            honeypot → zod → DB rate limit → privileged insert → Telegram notify (best-effort)
  ├─ /api/ai/chat (SSE)      rate limit → session → assistant loop → tool executors → streamed deltas
  ├─ /api/ai/session         resume visitor conversation (enabled? welcome + history)
  ├─ /api/ai/handoff         callback request → DB + Telegram notify
  ├─ /api/telegram/webhook   secret → dedupe claim → owner/private-chat auth → routing
  └─ /admin/* actions        requireAdmin (JWT + admin_profiles) → RLS client + publish guards
  │
  ├─ src/lib/ai/          config (env + ai_settings), tools (strict schemas), assistant (Responses loop)
  ├─ src/lib/telegram/    config, client (Bot API), notify, confirmations, media, ai, commands
  ├─ src/lib/security/    DB-backed rate-limit helpers (hashed identifiers)
  ├─ src/lib/admin/       auth, queries, actions, validation, publish guards, AI manager queries/actions
  ├─ src/lib/supabase/    public (anon+RLS), server (cookie SSR), privileged (service-role, server-only)
  └─ src/lib/repositories.ts  public read seam (Supabase when configured; local seed in dev only)
  ▼
Supabase (Postgres + Auth + Storage)      OpenAI (Responses API)      Telegram (Bot API)
```

Key rule: **components never hardcode content or secrets.** Pages read through repositories; mutations go through validated server actions/routes; secrets live only in server env vars.

## Luna AI request flow (website)

1. Browser generates/persists a visitor id → `GET /api/ai/session` returns `{enabled, welcome, history}` or an honest unavailable state.
2. `POST /api/ai/chat` validates input (zod), checks config + `ai_settings.enabled`, consumes DB rate limit, resolves/creates the `web` session.
3. `runAssistant` builds a grounded system prompt (published facts + owner instructions), feeds recent history to the Responses API, and executes at most **5 tool calls** (published-content reads; consent-gated enquiry creation; handoff requests). Text streams back over SSE; tool-prefatory text is buffered and discarded.
4. The user/assistant turns persist to `chat_messages`; tokens/latency/outcome persist to `ai_usage_logs` (visible in Admin → AI Manager → API usage & failures).

## Telegram flow

1. `POST /api/telegram/webhook`: secret-token check → `telegram_processed_updates` claim (dedupe) → authorized numeric user ID + private chat → handler.
2. Slash commands read live data (`/leads`, `/stats`, `/projects`, `/gallery`, `/drafts`, `/status`, `/settings`).
3. Natural language runs the same assistant loop with `source = 'telegram'` (separate session channel) plus admin tools (recent enquiries, counts, searches, draft creation). Publishing/deleting tools only **create confirmation tokens**; the owner taps Confirm (15-min, single-use, hashed token) and the server executes idempotently.
4. Media messages follow the draft pipeline in `src/lib/telegram/media.ts` (validate → private storage → metadata → preview → confirmation → publish media + gallery item).

## Data model additions (migration 0004)

`chat_sessions`/`chat_messages` (web/telegram/admin_test channels), `ai_settings` (singleton), `ai_usage_logs`, `human_handoff_requests`, `telegram_processed_updates`, `telegram_action_confirmations`, `telegram_media_uploads`, `telegram_notification_logs`, `ai_rate_attempts` + `consume_ai_rate_limit`. RLS is enabled on all; browser roles are revoked by default; admins read/manage through `is_admin()` policies; Telegram/rate tables are service-role only.

## Hosting shape

Standard Next.js server deployment (Vercel recommended, or Node/Docker — see `docs/deployment/`). No static export: server routes, auth actions, AI streaming and webhooks require a Node runtime. Health check: `GET /api/health` (configuration booleans only).
