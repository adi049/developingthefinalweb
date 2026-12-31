# Supabase Setup — Managed By Luna (Phases 2 + 3)

Complete guide to connecting the backend: database, Auth, Storage, the admin control centre, and the Phase 3 AI/Telegram tables. The original Phase 2 walkthrough remains at [`docs/SUPABASE_SETUP.md`](../SUPABASE_SETUP.md); this setup guide supersedes it where they differ (service-role key is now **required server-only**, migrations run through `0006`).

> Honesty note: migrations have been executed and RLS-tested against a **local PostgreSQL 16** with Supabase-compatible stubs (49/49 Phase 2 + 19/19 Phase 3 + 30/30 Phase 4 assertions — see `PHASE_STATUS.md`). They have **not** been applied to a live project from the build environment because no project credentials were available. Follow this guide on your project; nothing here requires editing source code.

## 1. Create the project and copy the three key values

1. Sign in at [supabase.com](https://supabase.com) → **New project** (Free plan is enough to start).
2. In the dashboard go to **Project Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Publishable key** (labelled “publishable” or legacy “anon”) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (server-only secret — never `NEXT_PUBLIC_*`, never in browser code, never commit it)
3. Put them in `.env.local` (locally) and in your host's server environment settings (production), then run `npm run validate:env`.

Where the service-role key is used (server routes only): `/api/enquiry`, `/api/ai/chat`, `/api/ai/session`, `/api/ai/handoff`, `/api/telegram/webhook`, Telegram/AI server libraries, and the AI Manager test runner (after admin verification). The admin dashboard itself always uses normal authenticated sessions + RLS.

## 2. Apply the migrations (in order — never reset an existing database)

From the **repository root**:

```bash
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
```

`db push` applies only pending migrations, in filename order:

1. `20260101000001_phase2_schema.sql` — all Phase 2 tables, RLS, buckets
2. `20260101000002_phase2_seed.sql` — verified starter content (idempotent)
3. `20260101000003_enquiry_server_only.sql` — removes anonymous access to `inquiries`; server-only writes
4. `20260101000004_phase3_ai_telegram.sql` — Luna AI + Telegram tables (see §4)
5. `20260101000005_final_catalogue.sql` — department accent correction + 28 catalogue services (68 total); idempotent
6. `20260101000006_phase4_hardening.sql` — Telegram claim/lease lifecycle columns + RPCs; global AI budget table + RPC (Phase 4)

If your project already has earlier phases applied, `db push` applies just the pending ones as needed. **Do not** run `db reset`/`db push --include-all` tricks on a production project with real records.

Alternative (SQL Editor): open each file from `supabase/migrations/`, paste, and run **in the same order**, one at a time.

Verify in **Table Editor**: `ai_settings` should contain the seeded row `id = 1` (enabled, with the default welcome message).

## 3. Storage buckets (created by migration 0001)

- `media-private` (private) — ALL uploads land here as drafts. Admin/Telegram-draft only.
- `media-public` (public read) — files move here **only** on publish.

Check under **Storage** in the dashboard that both buckets exist. App limits: images JPEG/PNG/WebP/AVIF ≤ 6 MB (site uploader), videos MP4/WebM ≤ 50 MB via resumable TUS in the admin; Telegram bot downloads are capped at 20 MB (see `TELEGRAM_SETUP.md`).

## 4. Phase 3 tables (migration 0004)

`chat_sessions`, `chat_messages`, `ai_settings`, `ai_usage_logs`, `human_handoff_requests`, `telegram_processed_updates`, `telegram_action_confirmations`, `telegram_media_uploads`, `telegram_notification_logs`, `ai_rate_attempts`, plus the `consume_ai_rate_limit` RPC.

Access model: browser roles (`anon`, non-admin `authenticated`) have **no access** to these tables. The service role (server routes only) writes/reads them. Authenticated admins may read chat/settings/usage/handoffs and update `ai_settings`/`human_handoff_requests` through `is_admin()` RLS policies — that is what Admin → AI Manager uses. Telegram tables have no dashboard policies at all.

## 5. Disable public sign-ups

**Authentication → Providers → Email:** turn **OFF** “Allow new users to sign up”. There is no public registration; the administrator account is created manually in the dashboard (next step).

## 6. Create the first administrator

1. **Authentication → Users → Add user:** email + strong password for the studio administrator (confirm the user if prompted).
2. **SQL Editor** — insert the profile row (replace the UUID with the new user's id from Authentication → Users):

```sql
insert into public.admin_profiles (user_id, role, display_name)
values ('THE-USER-UUID', 'admin', 'Studio Administrator');
```

3. Sign in at `/admin/login` (or click/tap the site logo 4 times quickly). Authorization always requires **both** a valid session **and** the `admin_profiles` row (`requireAdmin()` verifies the JWT against the database on every action). To revoke access later, delete the profile row.

## 7. Run the executable security tests

On a **local stack or a scratch project only** (never reset production):

```bash
npx supabase start                  # local Docker stack
npx supabase db reset               # local/scratch only: applies migrations + seed
npx supabase test db supabase/tests
```

Expect the Phase 2 suite (`rls_tests.sql`, 49 assertions) and the Phase 3 suite (`phase3_rls_tests.sql`, 19 assertions) to pass. Record real results in `PHASE_STATUS.md`.

## 8. Smoke tests after setup

1. Home page shows database departments/projects.
2. Submit the contact form → row in `public.inquiries` (`status = 'new'`) and Admin → Inquiries.
3. Log in to Admin → **AI Manager**: settings load, no setup warning.
4. Upload an image in Media Library → Publish → attach as a cover → check `/work/<slug>`.
5. `/admin` while logged out → redirected to `/admin/login`; a non-admin Auth user is rejected.

## 9. Troubleshooting

- **Enquiry/AI returns 503 “not connected”:** core env vars missing in that deployment (or migration 0003/0004 not applied). Run `npm run validate:env` in the same environment/host dashboard.
- **“new row violates row-level security policy”** on admin writes: the signed-in user lacks an `admin_profiles` row with `role = 'admin'`.
- **AI Manager shows a setup warning:** migration `0004` is not applied on this project yet.
- **Upload fails with 403:** bucket policies require an admin JWT — uploads only work from the logged-in admin UI (or the authorized Telegram flow).
- Never “fix” RLS by disabling it or adding permissive policies.
