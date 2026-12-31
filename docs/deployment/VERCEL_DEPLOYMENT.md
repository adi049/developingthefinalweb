# Deployment — Vercel (recommended)

Vercel is the recommended host: the app is a standard Next.js deployment **with server features** (API routes for AI chat/enquiries, the Telegram webhook, admin server actions). **Never** export it as a static site — static hosting cannot run the AI, webhook, or authenticated admin server code.

> Phase boundary: Phase 3 prepares hosting readiness (env docs, health check, build verification). The actual production deployment is **Phase 4** — this guide is the runbook for it.

## 1. Before deploying

1. Apply Supabase migrations `0001`–`0004` on the production project (see [`../setup/SUPABASE_SETUP.md`](../setup/SUPABASE_SETUP.md)). Use `db push` — never reset a database with real records.
2. Create the first admin Auth user + `admin_profiles` row; disable public sign-ups.
3. Prepare all env values (table below), including the OpenAI key and the Telegram trio if you want those live at launch.

## 2. Import and build settings

Import the Git repository in Vercel (**Add New → Project**). Framework preset: **Next.js** (auto-detected). In **Project Settings → Build & Development Settings** set:

- **Install Command:** `npm ci --legacy-peer-deps` (needed because the OpenAI SDK's optional zod peer conflicts with the app's zod v4 — see `LOCAL_SETUP.md`)
- **Build Command:** `npm run build`
- **Output Directory:** default (leave empty)
- **Node.js Version:** `22` (matches `.nvmrc`)

Root Directory: repository root.

## 3. Environment variables (Production — and Preview if you use it)

Set these in **Project Settings → Environment Variables**. Remember: `NEXT_PUBLIC_*` values are baked into the client bundle **at build time** — changing them requires a redeploy. Server-only secrets are read at runtime by serverless functions.

| Variable | Class | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | `https://YOUR-DOMAIN` |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Publishable (anon) key — RLS governs access |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only secret | service_role key — server routes only |
| `OPENAI_API_KEY` | Server-only secret | Luna AI; omit only if launching without chat |
| `OPENAI_MODEL` | Server-only | Optional; defaults to `gpt-4o-mini` |
| `TELEGRAM_BOT_TOKEN` | Server-only secret | From @BotFather |
| `TELEGRAM_WEBHOOK_SECRET` | Server-only secret | `openssl rand -hex 32` |
| `TELEGRAM_ALLOWED_USER_IDS` | Server-only | Numeric owner IDs, comma-separated |
| `RATE_LIMIT_HMAC_SECRET` | Server-only secret | Recommended HMAC secret |

## 4. Deploy, then verify

1. Deploy. Open `/api/health` on the production domain — expect `supabase: true`; integrations report their configured booleans.
2. Smoke-test: home page content from Supabase, `/admin/login`, a test enquiry (Admin → Inquiries), Luna AI chat (Admin → AI Manager test + public panel).
3. Register the Telegram webhook against the production URL (exact commands in [`../setup/TELEGRAM_SETUP.md`](../setup/TELEGRAM_SETUP.md) §4), then test `/start` from an authorized account.
4. Point `NEXT_PUBLIC_SITE_URL` at the final domain and redeploy if you used a preview/`vercel.app` domain first (canonical URLs/OG/sitemap follow it).

## 5. Rollback

Vercel keeps previous deployments: **Deployments → ⋯ → Promote to Production** on the last known-good build. Database migrations are forward-only — code rollbacks across a migration boundary need care (migration 0004 is additive: new tables + policies, no destructive changes to Phase 2 data).

## 6. Notes

- Admin uploads (TUS resumable) and the Telegram webhook work as normal Vercel serverless/route handlers; no custom server code is required.
- Keep Preview deployments' env secrets scoped: don't put production secrets on Preview if untrusted previews exist.
