# Security — Managed By Luna

This document describes the implemented security model (Phase 2 hardening + Phase 3) and the owner's responsibilities. It is a description of the code as built, verified locally where noted in `PHASE_STATUS.md` — live-project verification remains an owner step (see `GO_LIVE_CHECKLIST.md`).

## Trust boundaries

- **Browser (public):** only the publishable (anon) Supabase key, governed by Row Level Security. Anonymous visitors can read **published/active** content only and have **no access** to `inquiries`, chat tables, AI settings, or any Telegram table (explicit revokes in migrations `0003`/`0004`).
- **Admin dashboard:** Supabase Auth email/password sessions (public sign-ups disabled). Every server action re-verifies **both** a valid JWT **and** an `admin_profiles` row with `role = 'admin'` (`requireAdmin()`). Dashboards reads/writes go through authenticated RLS policies — never the service-role key.
- **Server-only privileged client:** `SUPABASE_SERVICE_ROLE_KEY` is read solely by `src/lib/supabase/privileged.ts` and imported only from server routes/libraries (`/api/enquiry`, `/api/ai/*`, `/api/telegram/webhook`, `src/lib/ai`, `src/lib/telegram`, `src/lib/admin/publish.ts`, AI Manager test runner after admin verification). It is never prefixed `NEXT_PUBLIC_` and never imported by client components. Build-time client bundles are audited for secret variable names (see `PHASE_STATUS.md`).

## Enquiries

- Server-side privileged writes; anonymous INSERT on `inquiries` removed (migration `0003`).
- Zod validation + consent enforcement server-side; honeypot field traps bots with a fake success (nothing stored).
- Database-backed atomic rate limiting (`consume_enquiry_rate_limit`, 5/min + 30/hr per SHA-256 IP hash, advisory-lock serialised). Logs contain only opaque request id + outcome — never payloads, emails, raw IPs or secrets.

## Luna AI (public website assistant)

- Official OpenAI SDK, **Responses API**, server-side only. `OPENAI_API_KEY` never reaches the browser; the dashboard shows configured/model booleans only (`/admin/ai`).
- **Fixed tools, no arbitrary SQL:** the model can only call strict-schema functions (`get_agency_information`, `search_services`, `get_service_details`, `search_portfolio`, `get_project_details`, `get_faqs`, `get_public_contact_information`, `create_enquiry`, `request_human_handoff`). Public tools select explicit columns and `status = 'published'` rows only — no private inquiries, admin profiles, internal notes or unpublished drafts are reachable.
- **Consent gate:** `create_enquiry` refuses to write unless the visitor explicitly agreed, then re-validates with the same zod schema as the enquiry API.
- **Limits:** max 5 tool calls per request, per-request timeouts, output/input caps, DB-backed rate limiting by hashed visitor id (`consume_ai_rate_limit`, 10/min + 120/hr; optional HMAC secret via `RATE_LIMIT_HMAC_SECRET`). Every run is recorded in `ai_usage_logs`.
- **Grounding:** system prompts instruct the model to answer from published content/tools only and to admit unknowns — never invent prices, results, testimonials, guarantees or un-offered services. (Prompting is defence-in-depth; the tool/RLS boundaries above are the hard controls.)

## Telegram control center

- **Webhook authentication:** `X-Telegram-Bot-Api-Secret-Token` must equal `TELEGRAM_WEBHOOK_SECRET` (constant-time compare). Missing config → 503, mismatch → 401; nothing processes before this passes.
- **Authorization by numeric user ID** (`TELEGRAM_ALLOWED_USER_IDS`) — usernames are never trusted — **and** only in a private chat with that user. Group chats and other accounts are ignored.
- **Idempotency:** each `update_id` is claimed once in `telegram_processed_updates` (primary key); Telegram redeliveries/replays are dropped.
- **Confirmation tokens:** every publish/delete requires an explicit owner tap. Tokens are random, stored only as SHA-256 hashes, expire in 15 minutes, are single-use (atomic consume), and can only be confirmed by the requesting owner ID. The AI can only *request* confirmations — execution happens server-side after the tap.
- **Media workflow:** authorized → size/format validated (≤ 20 MB Bot API download limit; image/video magic-byte + allow-list checks) → private draft storage → metadata/category → preview → confirmation → publish. Duplicates are detected by `telegram_file_unique_id`; failures are reported as failures.
- **Notifications** (enquiries, handoffs, media outcomes) go only to authorized IDs, are logged in `telegram_notification_logs`, and can never affect the underlying website submission.
- Telegram conversations are stored under `channel = 'telegram'` — fully separate from public web chats.

## Publishing integrity (shared with the admin)

Publishing a project/gallery item requires its media to be published in the public bucket (validated server-side in `src/lib/admin/publish.ts`). Bucket moves verify the source object, copy, update metadata, remove the source, and roll back on failure — partial failures are never reported as success. Media deletion refuses while references exist.

## Configuration & secrets hygiene

- `.env.example` lists only variables the code actually reads, classified Public / Server-only / Required / Optional.
- `npm run validate:env` reports missing variables by name **without printing values** (also validates Telegram ID format and URL shape).
- Real env files are git-ignored (`.env*` except `.env.example`). Rotate immediately if a secret is ever exposed: Supabase service-role (Dashboard → Settings → API → reset), OpenAI key (revoke + recreate), Telegram token (BotFather `/revoke`), webhook secret (regenerate + `setWebhook`), `RATE_LIMIT_HMAC_SECRET` (rotation resets rate-limit windows).

## Executable tests

- `supabase/tests/rls_tests.sql` (49 assertions) and `supabase/tests/phase3_rls_tests.sql` (19 assertions) — run with `npx supabase test db supabase/tests` (see `SUPABASE_SETUP.md` §7).
- Both suites were executed locally on PostgreSQL 16 with Supabase-compatible stubs (49/49 + 19/19 passing). A live-project run is still required before claiming live verification — see `PHASE_STATUS.md`.
