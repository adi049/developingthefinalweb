# Go-Live Checklist — Phases 2–4 (owner-run, production domain)

Tick each item only when actually tested on the **production** deployment/database. Phase 3/4 code is complete, but live connections (Supabase project, OpenAI key, Telegram bot) are owner configuration — do not mark an integration “live” until its real test below passes. Phase 4 additionally hardened production behaviour (composite AI rate limiting + global budget, Telegram lease/retry lifecycle, explicit server-only guards) — all verified locally on PostgreSQL (`PHASE_STATUS.md`), still to be confirmed live below.

## A. Supabase (production project)

- [ ] Env vars set on the host: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`; `npm run validate:env` (or host equivalent) shows core SET.
- [ ] Migrations applied in order via `npx supabase db push` (0001 → 0002 → 0003 → 0004 → 0005 → 0006); Table Editor shows `ai_settings` row `id = 1`. (0006 adds Telegram lease columns/RPCs + the global AI budget table — all additive.)
- [ ] Buckets `media-private` / `media-public` exist (Storage dashboard).
- [ ] Public sign-ups disabled; admin Auth user created + `admin_profiles` row inserted.
- [ ] `/admin` while logged out redirects to login; admin login works.
- [ ] RLS suites run on a local/scratch stack: `npx supabase test db supabase/tests` → Phase 2 (49) + Phase 3 (19) + Phase 4 (30) pass. Phase 4 already verified locally (98/98 on PostgreSQL 16) — re-run against your stack and record the date/result in `PHASE_STATUS.md`.

## B. Website + admin

- [ ] Home/services/work pages show database content; publish/unpublish a test project and see it change without redeploy.
- [ ] Contact form stores an enquiry (Admin → Inquiries) and rejects invalid input honestly.
- [ ] Media upload → publish → gallery item publish flow works (Admin Media Library/Gallery).
- [ ] `GET /api/health` returns `supabase: true`.

## C. Luna AI (website)

- [ ] `OPENAI_API_KEY` set server-side (model optional); Admin → AI Manager shows OpenAI configured.
- [ ] Public chat answers real questions from published services/projects/FAQs (ask 3–4, incl. one price question — it must not invent a price).
- [ ] Chat enquiry flow: completes only after explicit consent; `LUNA-…` reference matches Admin → Inquiries row.
- [ ] Human handoff from chat creates a request under AI Manager → Human handoff requests.
- [ ] AI Manager: conversations listed by channel; usage increments (tokens/tool calls); test-response panel replies.
- [ ] Pause test: disable assistant in AI Manager → public panel shows human options; re-enable.
- [ ] Spend guard: confirm `AI_GLOBAL_DAILY_LIMIT` is set sensibly on the host (default 1000 generations/day across web + Telegram); watch `ai_usage_logs` after launch.

## D. Telegram bot

- [ ] All three env vars set on the serving host; webhook registered (`getWebhookInfo` shows the production URL, no pending backlog).
- [ ] From the authorized ID in a **private** chat: `/start /help /status /leads /stats /projects /gallery /drafts /settings` all answer with real data.
- [ ] Natural language (if OpenAI set): “Show today's enquiries”, “How many projects are published?” answer correctly; asking to publish prepares a confirmation instead of publishing.
- [ ] Unauthorized account (second Telegram account): bot stays silent; group chat: ignored.
- [ ] Bad-secret probe: `curl -i -X POST https://YOUR-DOMAIN/api/telegram/webhook -d '{}'` → `401`.
- [ ] New website enquiry triggers a Telegram notification to the owner ID (also true for a Luna AI callback request).
- [ ] Media flow: send a small photo with Title/Category/Description → draft preview → **Publish → Confirm** → item live on `/gallery`; send an oversized/unsupported file → honest rejection (use admin uploader for >20 MB).
- [ ] Duplicate delivery: resend the same update (or watch for Telegram retries) — the bot must act once only (`telegram_processed_updates` shows one completed row per `update_id`).
- [ ] Check the Server/Function logs once for `[ManagedByLuna] telegram` errors — none expected in normal operation; repeated `handler failed` lines mean something needs attention (failures are recorded, not silent).

## E. Final

- [ ] `NEXT_PUBLIC_SITE_URL` equals the final production domain; redeploy after any `NEXT_PUBLIC_*` change.
- [ ] Secrets reviewed: nothing real committed (`.env.local` ignored), keys stored only in host env/manager.
- [ ] Update `PHASE_STATUS.md` feature-by-feature with what was actually connected and tested (Implemented and tested / Implemented but not externally connected / Requires owner configuration / Not yet verified / Blocked).
