# Final Handover — Managed By Luna

> **Lunar Experience addendum (2026-12-31):** colour system retuned to the exact
> Lunar tokens; phase-marker system + scroll-linked Moon indicator; photographic
> Moon hero composition with skippable eclipse entrance; per-department lunar art
> and feature imagery (see `ASSET_CREDITS.md`); catalogue 68 -> 74 capabilities via
> migration `0007_lunar_catalogue.sql`; all 8 portfolio destinations re-verified
> live. Lint/typecheck/build clean, pgTAP 98/98, sitemap 109 URLs, 105 internal
> links 0 broken. Still unconnected pending owner credentials: live Supabase,
> OpenAI, Telegram bot, Vercel deployment, and owner visual QA on real devices.
> Detail: `PHASE_STATUS.md` -> Lunar Experience.

Everything you need to run, connect, and launch this platform — in order,
beginners included. Work through the sections top to bottom; each names
exactly where to click/type and what “done” looks like. No step requires
editing source code.

**Honest starting point:** the application code is complete and verified
locally (build, lint, type checks, and database security tests — see
`PHASE_STATUS.md`). Live connections to Supabase, OpenAI, and Telegram
require **your** accounts and keys (they cannot be created by a developer
for you). Until each connection test below passes on your real
accounts/domain, that feature is “implemented, awaiting owner setup” —
this document marks precisely which is which.

---

## 1. What is completed

- **Public website** — home, about, services catalogue (68 services), portfolio
  + case studies, industries, process, insights/blog, gallery, contact,
  privacy/terms, sitemap/robots. Liquid-glass design with department colour
  identities (Digital = electric blue, Automate = violet, Creative = crimson,
  Growth = gold), a lazy-loaded Three.js glass crescent on desktop, and a rich
  CSS liquid treatment on mobile.
- **Admin control center** — inquiries, projects, portfolio categories, media
  library, gallery, services/departments, blog, FAQs, team, site settings,
  activity logs, **AI Manager**, and overview counts. Publishing is guarded
  (media must be public before content goes live); nothing unpublishes or
  breaks by accident.
- **Luna AI website assistant** — chat panel with streaming replies, history,
  retry, human handoff, enquiry creation only after explicit consent. Answers
  come only from published website content; it never invents prices,
  testimonials, or guarantees.
- **Telegram owner bot** — `/start /help /status /leads /stats /projects
  /gallery /drafts /settings`, natural-language management, media draft
  uploads with Preview/Edit/Publish/Cancel, confirmation-gated publishing,
  and instant new-enquiry notifications.
- **Hosting readiness** — Vercel runbook + Node/Docker alternative, health
  check (`/api/health`), environment validation (`npm run validate:env`),
  `.nvmrc`, Dockerfile.

Verified locally at handover: `npm run lint`, `npm run typecheck`,
`npm run build` clean; migrations 0001–0006 executed on PostgreSQL with the
pgTAP security suites passing (49 + 19 + 30 assertions); routes smoke-tested;
no secret values in client bundles. Details: `PHASE_STATUS.md`.

**Phase 4 hardening (included above):** AI rate limiting is now composite —
per-identity **and** per-IP hashed keys plus a global daily budget
(`AI_GLOBAL_DAILY_LIMIT`, default 1000) bounding total OpenAI spend. The
Telegram webhook uses an atomic claim/lease lifecycle: failed updates are
recorded and retried (bounded), never silently dropped. Every privileged
server module carries an explicit `server-only` guard.

## 2. What has been tested (and what has not)

- ✅ Production build, lint, types, env-validator, route smokes, RLS suites
  (local PostgreSQL), secret-bundle audit.
- ⚠️ Not yet verified anywhere: live Supabase project (migrations not yet
  applied to a real project), live OpenAI answers (no key), live Telegram
  bot (no bot token), Docker image build (no Docker in the build sandbox),
  and screenshot-based visual QA (no browser in the sandbox — do a quick
  manual pass on your own machine/phone after connecting, see §12).
  `docs/operations/GO_LIVE_CHECKLIST.md` turns each into a tick-box test.

## 3. Supabase configuration steps

Full guide: [`docs/setup/SUPABASE_SETUP.md`](setup/SUPABASE_SETUP.md)
(the top-level `docs/SUPABASE_SETUP.md` is the same guide's Phase 2 edition
with dated notes). Essentials:

1. Create a project at supabase.com → **Project Settings → API** → copy
   **Project URL**, **Publishable key**, and **service_role key**.
2. Paste into `.env.local` locally as `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
   (template: `.env.example`). In production, paste the same names into
   your host's environment settings — **never** edit source files for this.
3. From the repo root run `npx supabase link --project-ref YOUR_REF` then
   `npx supabase db push` (applies migrations 0001–0006 in order; never
   reset a database that holds real records).
4. **Storage** dashboard: confirm buckets `media-private` and `media-public`.
5. Verify: `npm run validate:env` shows core SET; open the site — content
   now comes from the database; submit a test enquiry and find it in
   Admin → Inquiries.

## 4. OpenAI configuration steps

Guide: [`docs/setup/OPENAI_SETUP.md`](setup/OPENAI_SETUP.md).

1. platform.openai.com → **API keys** → create key; ensure billing/quota.
2. Set server-side: `OPENAI_API_KEY=...` and optionally
   `OPENAI_MODEL=gpt-4o-mini` (default). Restart/redeploy after changes.
3. Admin → **AI Manager**: confirm “OpenAI: Configured”, use **Test
   responses**, then try the public chat button on the homepage.
4. Without the key the chat honestly shows WhatsApp/phone/email instead —
   it never fakes replies.

## 5. Telegram setup steps

Guide: [`docs/setup/TELEGRAM_SETUP.md`](setup/TELEGRAM_SETUP.md).

1. **@BotFather** → `/newbot` → save the token →
   `TELEGRAM_BOT_TOKEN` (server env only).
2. Message **@userinfobot** → your numeric ID →
   `TELEGRAM_ALLOWED_USER_IDS=123456789` (numbers only, never usernames;
   comma-separate multiple owners).
3. `openssl rand -hex 32` → `TELEGRAM_WEBHOOK_SECRET`.
4. Deploy the site to a public HTTPS URL first, then register the webhook
   (exact curl commands in the guide) and check `getWebhookInfo`.
5. Test from your own account in a **private** chat: `/start`, `/status`,
   `/leads`. A second account must get no reply.

## 6. Admin login setup

1. Supabase → **Authentication → Providers → Email**: turn OFF public
   sign-ups.
2. **Authentication → Users → Add user** (your admin email + strong password).
3. **SQL Editor**: insert your profile row (replace the UUID):

```sql
insert into public.admin_profiles (user_id, role, display_name)
values ('THE-USER-UUID', 'admin', 'Studio Administrator');
```

4. Sign in at `/admin/login` (or tap the website logo 4× quickly — that is
   only an unlisted doorway; the real protection is Supabase Auth + the
   profile row, checked on every action). No public registration exists.

## 7. How to upload and publish projects

Admin → **Projects** → New project: title, category (create categories
under **Portfolio Categories**), description, industry, live URL, cover
image (from Media Library), attached screenshots/videos, featured flag.
Save as **Draft** first; **Publish** only works when the cover/attached
media are themselves published (the admin tells you plainly if not).
Published projects appear on `/work` automatically — no redeploy.

By Telegram: ask the bot “Create a new website project draft” and answer
its questions; publishing always waits for your **Confirm** tap.

## 8. How to manage photos/videos

- **Website uploader (recommended for large files):** Admin → Media
  Library. Images ≤6 MB direct; videos up to 50 MB resumable. Uploads land
  as private drafts; **Publish** moves them public. Deleting is refused
  while anything still references the file.
- **Telegram:** send photo/video (≤20 MB) with caption lines
  `Title: … / Category: … / Description: …`. It becomes a private draft;
  use Preview/Edit/Publish/Cancel; Publish needs your Confirm tap, then
  the item appears in `/gallery`. Over 20 MB or unsupported formats are
  honestly rejected → use the Media Library instead.
- **Gallery page** (`/gallery`) shows only published items, with category
  filters and a lightbox.

## 9. How to deploy to Vercel

Guide: [`docs/deployment/VERCEL_DEPLOYMENT.md`](deployment/VERCEL_DEPLOYMENT.md).
Short version: import the repo → Install command `npm ci --legacy-peer-deps`
→ Build `npm run build` → Node 22 → set all env vars (table in the guide)
→ Deploy → check `/api/health` → register the Telegram webhook on the
production URL. Deployment itself is the Phase 4 step; nothing has been
deployed yet.

## 10. How to attach a custom domain

1. Vercel → your project → **Settings → Domains** → add your domain
   (e.g. `managedbyluna.com` and optionally `www`).
2. At your registrar/DNS host, add the DNS record Vercel shows (usually an
   `A` record to `76.76.21.21` for the apex, and a `CNAME` for `www` to
   `cname.vercel-dns.com`) — exact values are displayed in Vercel; copy
   those, don't guess.
3. Wait for “Valid Configuration”. Vercel issues/renews the **SSL
   certificate automatically** (HTTPS everywhere) — no manual SSL steps.
4. Set `NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN` in Production env vars
   and **redeploy** (public URLs are baked in at build time).
5. Re-register the Telegram webhook with the final domain (guide §4) and
   re-check `/api/health`.

Self-hosted Node/Docker: your reverse proxy (nginx/Caddy/Traefik) owns
SSL — obtain certificates (e.g. Let's Encrypt via your proxy's normal
flow), terminate HTTPS there, and proxy to the app; see
[`docs/deployment/NODE_HOSTING.md`](deployment/NODE_HOSTING.md).

## 11. How to manage environment variables

- **Local:** `.env.local` in the repo root (git-ignored; template
  `.env.example`). Restart `npm run dev` after edits; rebuild (`npm run
  build`) for production behaviour.
- **Vercel:** Project → Settings → Environment Variables (Production).
  Server secrets read at runtime; `NEXT_PUBLIC_*` changes need a redeploy.
- **Check anytime:** `npm run validate:env` lists what is set/missing by
  name — values are never printed.
- **Rotate a leaked secret immediately:** Supabase service-role (Dashboard
  → Settings → API → reset), OpenAI key (revoke + recreate), Telegram token
  (BotFather `/revoke`), webhook secret (regenerate + re-register webhook).

**Backup & recovery (know before launch):** Supabase keeps automatic
backups/restore points per your plan (check Project Settings → Database →
Backups; point-in-time recovery may require a paid plan). For a manual
export anytime: Supabase dashboard → **Database → Backups**, or export
tables from the Table Editor. The app's own data is also recoverable from
Git + migrations (code is in GitHub; content lives in Supabase). Test a
restore on a scratch project once after go-live.

## 12. Outstanding manual steps (owner)

1. Create/attach the live Supabase project; apply migrations 0001–0006
   (`db push`); disable sign-ups; create the admin user + profile row (§3/§6).
2. Run the RLS suites on a local/scratch stack: `npx supabase test db supabase/tests`.
3. Add `OPENAI_API_KEY` (+ optional model) server-side; test the chat (§4).
4. Create the Telegram bot, register the webhook on the public URL, test
   from an authorized ID + one unauthorized account (§5).
5. Deploy (Phase 4) to Vercel or Node/Docker; attach the custom domain;
   set `NEXT_PUBLIC_SITE_URL`; re-register the webhook (§9/§10).
6. Work `docs/operations/GO_LIVE_CHECKLIST.md` end-to-end on production
   (enquiry → admin → Telegram ping; media draft → confirm → `/gallery`;
   AI pause/unpause; bad-secret webhook probe → 401).
7. Human visual pass on your own devices (360–1920 px): hero, dept colours,
   glass legibility, AI chat, admin — screenshots were impossible in the
   build sandbox, so this first human look matters.
8. Optional later: a **Testimonials** admin section exists in *no* form yet,
   deliberately — the site must not fabricate praise. Add one only when
   genuine, permissioned testimonials exist to populate it.

Questions while doing any step: the per-topic guides in `docs/setup/`,
`docs/deployment/`, `docs/security/`, and `docs/operations/` mirror this
document with commands and troubleshooting. `PHASE_STATUS.md` is the
per-feature truth table — update it as each live test passes.
