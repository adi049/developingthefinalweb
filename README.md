# MANAGED BY LUNA — Official Website (Phase 4 — production hardening complete; live connection pending owner config)

A premium public website for **Managed By Luna** — a digital growth, technology,
creative and automation studio. **Next.js (App Router) + TypeScript + Tailwind CSS v4**,
backed by **Supabase (Postgres + Auth + Storage)** with a typed repository layer,
a secure database-driven admin control centre, the **Luna AI** website assistant
(OpenAI Responses API, server-side tool calling), an **AI Manager** in the admin,
and a **Telegram owner control center** (commands, natural-language management,
confirmation-gated publishing, media drafts, enquiry notifications).

See [`PHASE_STATUS.md`](PHASE_STATUS.md) for exactly what is implemented vs.
waiting on owner configuration (live Supabase/OpenAI/Telegram connections are
owner setup — nothing unconnected is claimed as working). Setup guides:
[`docs/setup/`](docs/setup/) · Security: [`docs/security/SECURITY.md`](docs/security/SECURITY.md) ·
Deployment: [`docs/deployment/`](docs/deployment/) · Operations: [`docs/operations/`](docs/operations/).

> Brand assets, verified contact details, team information and the live-project
> portfolio were carried over from the studio's existing site
> (`adi049/ManagedByLuna`). See [`docs/PROJECT_INSPECTION.md`](docs/PROJECT_INSPECTION.md)
> and [`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md).

## Quick start

Run from the repository root:

```bash
npm ci --legacy-peer-deps       # Node 22 (see .nvmrc); flag needed for the OpenAI SDK's optional zod peer
cp .env.example .env.local      # fill core Supabase values (docs/setup/SUPABASE_SETUP.md)
npm run validate:env            # checks variable names only — never prints values
npm run dev                     # http://localhost:3000
```

Without Supabase env vars, development falls back to local seed data (loudly
logged); without `OPENAI_API_KEY`, Luna AI honestly shows human contact options;
without the Telegram env trio, the webhook fails closed. Production without
Supabase renders empty content by design — never silent stale data.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint (Next.js core-web-vitals + TS) |
| `npm run typecheck` | Strict TypeScript check (`tsc --noEmit`) |
| `npm run validate:env` | Env presence check — names/status only, exits 1 if core vars missing |

## Routes

- `/` — Home (liquid-glass hero with lazy Three.js crescent, departments, selected work, process, industries, why Luna, team, FAQ, CTA)
- `/about` — studio story, beliefs, capabilities, team, approach
- `/services` — catalogue of 4 departments / 74 services (Lunar Experience)
- `/services/[department]`, `/services/[department]/[capability]` — department + 74 service pages
- `/work` + `/work/[slug]` — portfolio (filters/search) + case studies (verified live projects)
- `/industries` + `/industries/[slug]` — six industry guides
- `/process` — interactive project journey
- `/insights` + `/insights/[slug]` — editorial blog
- `/gallery` — public media gallery (published library media + external videos, lightbox)
- `/contact` — enquiry form persisted to Supabase `inquiries` (server-side privileged write only; DB-backed rate limiting; honest states)
- `/admin/login` — administrator sign-in (hidden entry: click/tap the logo 4× quickly)
- `/admin/*` — control centre: overview, inquiries, projects, categories, media library, gallery, services, blog, FAQs, team, **AI Manager**, settings, activity logs (database admins only)
- `/privacy`, `/terms` — legal pages
- `/sitemap.xml`, `/robots.txt` — generated SEO files

### API routes (Phase 3 server surface)

- `POST /api/enquiry` — hardened enquiry endpoint (honeypot, zod, DB rate limit, Telegram notification best-effort)
- `POST /api/ai/chat` — Luna AI streaming chat (SSE; DB rate-limited; max 5 tool calls/request)
- `GET /api/ai/session` — resume visitor conversation / welcome / availability
- `POST /api/ai/handoff` — human callback request (DB + Telegram notification)
- `POST /api/telegram/webhook` — owner bot webhook (secret-token verified, deduped, authorized-ID + private-chat only)
- `GET /api/health` — deployment health/configuration booleans (no secret values)

Luna AI answers from **published** Supabase content only (agency info, services,
portfolio, FAQs, public contact) via fixed server-side tools — it never invents
prices, results, testimonials or guarantees, and creates enquiries only with
explicit visitor consent. The Telegram bot mirrors management by slash commands
(`/start /help /status /leads /stats /projects /gallery /drafts /settings`) and
natural-language AI with **admin tools that can only propose** publishes/deletes:
every such action needs an explicit owner confirmation tap (15-minute, single-use,
hashed tokens). Media sent to the bot lands as private drafts and publishes only
after confirmation (≤20 MB; larger files via the admin uploader).

## Architecture

```text
src/
  app/            Routes (App Router): public pages, /admin, /api (enquiry, ai, telegram, health)
  components/
    ui/           shadcn/ui-style primitives (Button + CVA, SectionHeading)
    layout/       Header (+mobile menu), Footer, Logo, floating actions + Luna AI chat, WhatsApp icon
    glass/        Liquid-glass system (panels, buttons, modal, tooltip, tilt/magnetic…)
    three/        Lazy Three.js liquid crescent (desktop/motion-gated, artwork fallback)
    motion/       Reveal/MaskReveal, Marquee
    sections/     PageHero, CtaBand, FAQ accordion, Team, ProcessTimeline, EnquiryForm, PostFilter
    work/         ProjectCover/Card/Gallery (filterable portfolio)
    admin/        Shell, UI primitives, managers incl. AI Manager client
  config/site.ts  Single source of truth: brand, verified contact, AI defaults
  data/           Typed local seed content (dev fallback only)
  lib/
    types.ts, repositories.ts (public read seam), utils.ts, seo.ts
    supabase/     public (anon+RLS), server (cookie SSR), privileged (service-role, server-only)
    admin/        auth (requireAdmin), queries, actions, validation, publish guards, ai-queries/actions
    ai/           config (env + ai_settings), tools (strict schemas), assistant (Responses loop)
    telegram/     config, client (Bot API), notify, confirmations, media, ai, commands
    security/     DB-backed rate-limit helpers (hashed identifiers)
supabase/         Migrations 0001–0007 (schema/RLS/buckets, seed, server-only enquiries, Phase 3 AI/Telegram,
                  final catalogue 0005, Phase 4 hardening 0006, Lunar catalogue 0007)
                  + executable pgTAP suites (49 + 19 + 30 assertions; locally verified, live run pending owner)
scripts/          validate-env.mjs — env presence checker (never prints values)
docs/             setup/ · deployment/ · security/ · operations/ · architecture/ + design/inspection records
public/images/    Optimized brand assets (crest, crescent artwork, OG image, team portraits)
Dockerfile        Production Node image (alternative to Vercel; see docs/deployment/NODE_HOSTING.md)
PHASE_STATUS.md   Per-feature honest status (implemented/tested vs owner-configuration pending)
```

**Data-flow rules:** components never hardcode content. Public pages read through
`src/lib/repositories.ts`; mutations go through validated server actions/routes;
the service-role key exists only in server code (`src/lib/supabase/privileged.ts`);
the admin dashboard always uses authenticated sessions + RLS.

## Design system

Tokens (colours extracted from the original crest artwork, typography, radii,
shadows, motion) live in `src/app/globals.css` — a layered liquid-glass system
(crystal/frosted/liquid/iridescent surfaces, constrained water/refraction on
decorative layers only, reduced-motion + no-WebGL fallbacks). Full documentation:
[`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md); visual verification record:
[`VISUAL_QA.md`](VISUAL_QA.md) (screenshots unavailable in the build sandbox —
see its honesty note).

Brand highlights: abyss `#030206`, champagne gold `#b8862b/#d4af37`, crimson
`#9f1239`, royal `#4c1d95`, ivory `#faf7f1`. Fonts (Cinzel, Cormorant Garamond,
Montserrat, Space Grotesk) are self-hosted via Fontsource.

## Environment

Only variables the code actually reads (see `.env.example` for the classified,
commented list; verify with `npm run validate:env`):

| Variable | Class | Required | Purpose |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | no | Canonical URL (default https://managedbyluna.com) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | **core** | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | **core** | Publishable (anon) key — safe only because RLS governs every table (legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` also accepted) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | **core** | Privileged server writes (enquiries, AI/Telegram routes) — never browser code |
| `OPENAI_API_KEY` | Server-only | for Luna AI | OpenAI secret key (Responses API) |
| `OPENAI_MODEL` | Server-only | no | Model override (default `gpt-4o-mini`) |
| `TELEGRAM_BOT_TOKEN` | Server-only | for bot | BotFather token |
| `TELEGRAM_WEBHOOK_SECRET` | Server-only | for bot | Webhook shared secret (`openssl rand -hex 32`) |
| `TELEGRAM_ALLOWED_USER_IDS` | Server-only | for bot | Comma-separated numeric owner IDs (never usernames) |
| `RATE_LIMIT_HMAC_SECRET` | Server-only | recommended | HMAC key for hashing rate-limit identifiers |

**Never** commit `.env.local` (git-ignored). Assistant behaviour (enabled,
welcome message, approved instructions) is owner-controlled in Admin → AI Manager
(`ai_settings` table) — no source edits needed.

## Owner documentation map

- Local dev: [`docs/setup/LOCAL_SETUP.md`](docs/setup/LOCAL_SETUP.md)
- Supabase (keys, migrations 0001–0004, admin creation, tests): [`docs/setup/SUPABASE_SETUP.md`](docs/setup/SUPABASE_SETUP.md)
- OpenAI/Luna AI: [`docs/setup/OPENAI_SETUP.md`](docs/setup/OPENAI_SETUP.md)
- Telegram bot: [`docs/setup/TELEGRAM_SETUP.md`](docs/setup/TELEGRAM_SETUP.md)
- Deploy (Vercel recommended / Node+Docker): [`docs/deployment/`](docs/deployment/)
- Security model: [`docs/security/SECURITY.md`](docs/security/SECURITY.md)
- Day-to-day operations + go-live checklist: [`docs/operations/`](docs/operations/)

## Phase boundaries

Phase 1: public frontend. Phase 2: Supabase backend + admin (plus final
hardening). Visual sprint: liquid-glass transformation (behaviour/data preserved).
Phase 3 (this): Luna AI + Telegram control center + hosting readiness — code
implemented and locally verified (lint/typecheck/build, local PostgreSQL RLS
suites, route/env smoke checks); **live connections await owner configuration**
(Supabase project application, OpenAI key, Telegram bot/webhook). Production
deployment itself is Phase 4 (runbooks in `docs/deployment/`).
