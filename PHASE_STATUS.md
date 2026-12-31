# PHASE STATUS — MANAGED BY LUNA

_Last updated: 2026-12-31 · Branch: `arena/e4a04a89-developingthefinalweb`_

## Lunar Experience — COMPLETE (code + local verification) ✅

Refinement sprint: the premium, real-Moon-inspired transformation of the
existing app. Architecture, Supabase, admin, Luna AI and Telegram unchanged.

### Delivered

- **Colour system:** exact Lunar tokens in `src/app/globals.css` — Obsidian
  `#080B12`, Charcoal `#101522`, Crater `#303746`, Moonstone `#D5D8DF`, Lunar
  White `#ECEEF2`, Ivory `#F4F1E9`, Lunar Blue `#879BB9`, Eclipse `#455D81`,
  Champagne `#B89B72`, Pale Silver `#AEB7C6`; controlled crimson/violet/gold
  accents retained. New utilities: `.lunar-contour`, `.lunar-ring`,
  `.lunar-sweep`, `.text-lunar-gradient`, `.lunar-orbit`.
- **Phase system:** `src/components/lunar/moon-phase.tsx` (server-safe marks) +
  `moon-phase-indicator.tsx` (client, xl screens, reduced-motion gated,
  scroll-linked waxing→waning disc). `SectionHeading` gained a `phase` prop;
  homepage sections carry New→Full→Waning markers.
- **Hero:** “Where Vision Meets the Digital Universe.” with brief supporting
  copy; skippable eclipse-veil entrance (session-remembered, reduced-motion
  off); photographic Moon disc + moonlight sweep + orbital rings layered with
  the existing 3D liquid-glass crescent (GSAP parallax). `PageHero` gained a
  circular lunar composition, wired per department with distinct imagery.
- **Imagery (see `ASSET_CREDITS.md`):** genuine Moon photographs (Unsplash
  License) alpha-cut to transparent discs; procedural crater texture;
  department feature images — Digital/Automate custom generated artwork
  (captioned “Illustrative artwork”), Creative/Growth Unsplash photographs.
  No rights-managed stock, no Unsplash+, no mockup-site PSDs.
- **Catalogue:** 68 → **74 capabilities** (Digital 21, Automate 14, Creative
  21, Growth 18). Migrated legacy website types (Luxury/Classic/Aesthetic/
  Portfolio/Creative) + Boosted Posts; enriched Social Media Management
  (sample rhythm presented as tailored sample, never a guarantee; workflow)
  and Meta Ads. Migration `0007_lunar_catalogue.sql`.
- **Portfolio verification:** all 8 destinations fetched live. URVI corrected
  to makeup artistry & academy; NEW RPL treated as diagnostics website;
  both 24Seven entries point at the one verified live destination with
  honest, non-duplicated framing.
- **Chrome polish:** department `PageHero` lunar art; floating WhatsApp
  (official icon, green glow), Call, and Luna AI (“Talk to our AI Assistant”
  tooltip/label, highlighted, orbital animation) verified in code.

### Verification (2026-12-31)

- `npm run lint`, `npm run typecheck`, `npm run build` — clean.
- Local PostgreSQL: migrations 0001–0007 applied; pgTAP **98/98** (49 + 19 + 30).
- Production smoke: `/` 200 with new headline/copy/Moon disc; dynamic routes
  404 without Supabase **by design** (fail-visible, Phase 4 rule).
- Dev smoke (local fallback data): home, 4 departments, `luxury-websites`,
  `boosted-posts`, services, work, gallery, about, contact all 200; digital
  and growth feature + lunar images present; sitemap **109** URLs.
- Internal links: **105 unique paths checked, 0 broken.**
- Screenshots: still unavailable in sandbox (no browser binaries) — owner
  device pass required. See `VISUAL_QA.md`.

## Phase 1 — COMPLETE ✅

Public website frontend: foundation, design system, complete content, all
public routes, SEO/accessibility groundwork, and a backend-ready data layer.

### Delivered

- **Foundation:** Next.js 15.5 (App Router) + React 19.3 + TypeScript (strict)
  + Tailwind CSS v4. Motion 12, GSAP 3.15 (ScrollTrigger hero parallax),
  Lucide icons, CVA button system (shadcn/ui pattern), clsx + tailwind-merge.
- **Brand preservation:** original crest, favicon, crescent artwork, OG image
  and real team portraits carried over from `adi049/ManagedByLuna` and
  optimized (−90%+ image weight). Original palette extracted into CSS-variable
  design tokens (`src/app/globals.css`, `docs/DESIGN_SYSTEM.md`). Light premium
  base with dark cinematic sections, per brief.
- **All 13 page groups:** Home (11 sections), About, Services catalogue,
  4 department pages, 40 individual service pages, Portfolio + 8 case studies
  (verified live URLs, CSS-composed covers — no fabricated screenshots),
  6 industry pages, Process, Insights + 6 articles, Contact, Privacy, Terms,
  custom 404. **80 routes generated at build.**
- **Verified data only:** phone `+91 93118 57277`, WhatsApp, email, 3-person
  team with real roles/portraits, 8 live projects. No invented stats,
  testimonials, addresses or social links (socials are `null` in config and
  render nothing until verified).
- **Interactions:** filterable/searchable portfolio & blog, accessible FAQ
  accordion, scroll-reveals, marquee, GSAP hero parallax, page transitions,
  mobile menu, floating WhatsApp/call + AI-assistant placeholder panel,
  validated enquiry form with honest Phase-1 "not connected yet" behaviour.
- **SEO/accessibility:** per-route metadata, canonical, OG/Twitter, generated
  sitemap (74 URLs) + robots, JSON-LD (Organization/WebSite/Service/
  BlogPosting), semantic HTML, focus states, skip-link, `prefers-reduced-motion`
  support throughout.
- **Architecture:** typed models (`src/lib/types.ts`), centralized config
  (`src/config/site.ts`), typed datasets (`src/data/*`), repository layer
  (`src/lib/repositories.ts`), enquiry service interface
  (`src/services/enquiry.ts`). Server components by default; client islands
  only where interaction requires.

### Verification (actually executed)

| Check | Result |
| --- | --- |
| `npm install` | ✅ 342 packages, compatible current stables |
| `npm run lint` | ✅ clean (0 errors, 0 warnings) |
| `npm run typecheck` | ✅ strict TS, clean |
| `npm run build` | ✅ success — 80 static routes, First Load JS ≈ 103–223 kB by route |
| Production server smoke test | ✅ 200 on all public routes + sitemap/robots/assets; 404 page on unknown paths |
| Content audit (curl HTML) | ✅ hero copy, departments, projects, team, verified contacts present; no fabricated metrics/testimonials |

## Phase 2 — CODE COMPLETE, EXTERNAL SETUP PENDING ⚠️

Supabase backend, dynamic CMS and secure admin control centre are fully
implemented in code. **No live Supabase project was available in the build
environment**, so migrations are written but **not applied to a live
project**, and no live login/upload was tested. They **have** been executed
against a local PostgreSQL 16 with Supabase-compatible stubs, and the pgTAP
RLS suite passes 49/49 there (see *Phase 2 Final Hardening* below). Nothing
in this section claims a live integration that has not happened. Owner
setup: [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md).

### Tables (migration `20260101000001_phase2_schema.sql`)

`admin_profiles` · `service_departments` · `services` · `portfolio_categories`
· `projects` · `media_assets` · `project_media` · `gallery_categories` ·
`gallery_items` · `inquiries` · `blog_categories` · `blog_posts` · `faqs` ·
`team_members` · `site_settings` (single row, id=1) · `activity_logs` — plus
`industries` and `process_steps` so the Phase 1 seed list is DB-complete.
UUID PKs, FKs with deliberate delete actions, unique slugs, CHECK constraints
(status domains, URL shapes, gallery source rule), `updated_at` triggers,
status/sort indexes.

### Seed (migration `20260101000002_phase2_seed.sql`, generated from `src/data/`)

Idempotent (`ON CONFLICT DO NOTHING` / guarded inserts): 4 departments,
40 services, 6 portfolio categories, 8 verified published projects,
4 blog categories, 6 posts, 10 FAQs, 3 team members, 6 industries,
6 process steps, verified `site_settings` row (socials NULL).

### RLS & storage

RLS enabled on all 18 tables with explicit policies: anon reads
published/active only; `is_admin()` SECURITY DEFINER helper (pinned
`search_path`) checks the `admin_profiles` row — authenticated alone is
never admin. Migration `20260101000003` hardening supersedes the original
anon-INSERT design: `inquiries` now has **no anonymous access at all**
(server-only writes via the enquiry route). Buckets `media-private`
(admin-only) and `media-public` (public read, admin write); uploads land
private as drafts and move to public only on publish.
`supabase/tests/rls_tests.sql` (49 pgTAP assertions) — **executed locally:
49/49 PASS** (PostgreSQL 16 + Supabase-compatible stubs); a live-project run
is still pending owner setup.

### Auth & admin (`/admin/*`, noindex)

Supabase email/password + cookie sessions via `@supabase/ssr`; no public
registration. Hidden entry: 4 quick logo clicks/taps → `/admin/login`
(discovery only). `requireAdmin()` verifies JWT **and** DB role on every
server action. Sections: Overview (live counts), Inquiries (search/filter/
status/notes/delete), Projects (CRUD, cover + attached media, publish),
Portfolio/Gallery/Blog Categories (CRUD, reorder, delete-guard), Media
Library (XHR ≤6 MB / TUS resumable above, publish moves buckets), Gallery
Management, Services & departments, Blog & Insights, FAQs, Team,
Site Settings, Activity Logs. Toasts, confirmations, empty states,
mobile drawer nav, activity logging without secrets.

### Enquiry flow

`POST /api/enquiry`: Zod server validation, honeypot, per-IP rate limit
(5/min, 30/hr), anon INSERT via RLS, `LUNA-<id>` reference returned, honest
503 when Supabase is unconfigured. Form styling/UX preserved from Phase 1.

### Repository migration & publishing

All public pages (home, about, services×3, work×2, industries×2, process,
insights×2, gallery, contact, sitemap, layout settings) read through
`src/lib/repositories.ts` — Supabase when configured; local seed in
development only; empty + logged in production when unconfigured (never
silent stale data). Publishing/unpublishing revalidates affected public
routes + sitemap, so new slugs go live without rebuilds.

### Verification (actually executed in this environment)

| Check | Result |
| --- | --- |
| `npm install` (Phase 2 deps) | ✅ `@supabase/supabase-js` 2.121.0, `@supabase/ssr` 0.12.7, `zod` 4.6.7, `tus-js-client` 4.3.1 |
| `npm run typecheck` | ✅ strict TS clean |
| `npm run lint` | ✅ 0 errors, 0 warnings |
| `npm run build` | ✅ success — all public + 14 admin routes compile |
| Migrations 0001–0003 + 49-assertion pgTAP RLS suite (local PostgreSQL 16, Supabase-compatible `auth`/`storage` stubs) | ✅ **executed locally — all migrations apply cleanly, 49/49 assertions pass** (see hardening section) |
| Live Supabase project / live auth / live uploads | ⚠️ **PENDING — no project credentials available; not claimed** |

### Remaining external setup (owner)

1. Create Supabase project; set env vars (§2 of setup guide); redeploy.
2. Apply all three migrations in order; confirm seed counts.
3. Disable sign-ups; create first Auth user + `admin_profiles` row.
4. Re-run `supabase test db` on the real project to confirm the local results.
5. Smoke-test login, enquiry persistence, upload→publish, gallery publish.

## Phase 2 Final Hardening — VERIFIED LOCALLY ✅ (live project pending)

1. **Server-only enquiries** (migration `20260101000003_enquiry_server_only.sql`):
   anonymous INSERT on `inquiries` dropped and all anon table privileges
   revoked. A dedicated server-only privileged client
   (`src/lib/supabase/privileged.ts`, `SUPABASE_SERVICE_ROLE_KEY` — never
   `NEXT_PUBLIC_*`, never imported by browser code) serves only
   `POST /api/enquiry`. Admin dashboard unchanged: normal authenticated
   sessions + RLS. Rate limiting is now **database-backed and atomic**
   (`public.consume_enquiry_rate_limit`, 5/min + 30/hr per SHA-256 IP hash,
   advisory-lock serialised, opportunistic cleanup) replacing the in-memory
   `Map`. Honeypot-first fake success, Zod validation, consent enforcement,
   safe logging (request id + outcome only), and honest 503 (unconfigured /
   DB failure) / 429 (limited) responses preserved.
2. **Published-media dependency protection** (`src/lib/admin/actions.ts`):
   unpublishing media is blocked while any *published* project cover,
   project-gallery item, gallery item, blog cover or published team photo
   references it, with an admin message naming what to unpublish/detach
   first. Publishing a project/blog/gallery item validates that its cover
   and attached media are published and in the public bucket; team-photo
   changes on published members likewise. Pages can never go live with
   inaccessible media.
3. **Storage integrity:** media registration is idempotent and verifies the
   storage object exists before writing metadata; the upload widget deletes
   the just-uploaded object if registration fails (no orphans). Bucket moves
   (publish/unpublish) download-verify, copy, update metadata, remove the
   source, and run compensating rollbacks on any failure; deletes back up
   the object in memory and restore it if metadata deletion fails. Storage
   errors are never reported as success; XHR/TUS progress untouched;
   private-draft/public-published separation maintained.
4. **Category deletion:** blocked with plain-language counts when any
   projects/content (any status) still reference the category; FK races
   surface the same friendly message — never raw database errors.
5. **Documentation:** `.env.example`, `docs/SUPABASE_SETUP.md`, `README.md`
   updated (server-only key guidance, 3-migration order, 503/429 behaviour).

### Hardening verification (actually executed)

| Check | Result |
| --- | --- |
| Migrations 0001–0003 on local PostgreSQL 16.2 (Supabase-compatible stubs; only local deviation: `pgcrypto` line stripped as the minimal bundled Postgres lacks contrib — `gen_random_uuid()` is core since PG13) | ✅ all apply cleanly — caught and fixed one latent bug: `is_admin()` is now created after `admin_profiles` (PostgreSQL validates SQL bodies at CREATE) |
| pgTAP RLS suite (`supabase/tests/rls_tests.sql` + `000-setup-tests-hooks.sql`, role/JWT simulation via `SET LOCAL ROLE` + `request.jwt.claims`) | ✅ **49/49 PASS** — anon cannot read/insert `inquiries`, sees published-only content and public media only, cannot upload/delete; non-admin cannot modify content, read admin data, or self-promote via `admin_profiles`; admin manages content; `activity_logs` immutable even for admins; rate-limiter RPCs service-role-only and functional |
| `npm run lint` / `npm run typecheck` / `npm run build` | ✅ clean / clean / success — all public + 14 admin routes compile |
| Enquiry route smoke (unconfigured) | ✅ honest 503; invalid payload 422; honeypot fake-success 200 |
| Live Supabase project | ⚠️ **still pending owner credentials — not applied, not claimed** |

## Visual Transformation — Luna Liquid Experience ✅ (code-verified; screenshots unavailable)

Complete premium visual redesign on top of the preserved Phase 1/2 systems
(no schema, auth, RLS, enquiry, routing or data-contract changes):

- **Liquid-glass design system** (`globals.css`, `@layer components`):
  frosted / crystal / liquid / iridescent multi-layer surfaces (specular
  masked edges, inner reflections, chromatic rim light, pearl drift),
  upgraded in place so all existing glass usages transformed together.
- **Component library** (`src/components/glass/`): LiquidGlassPanel,
  IridescentSurface, CrystalCard, LiquidButton (ripple + magnetic),
  GlassBadge, GlassModal, GlassTooltip, GlassInput,
  FloatingGlassElement, Tilt, Magnetic, LiquidFilters.
- **Water/refraction**: SVG feTurbulence displacement filters on
  decorative blobs only, organic blob morphs, press-point ripples,
  iridescent sheens — never on text or controls.
- **Hero**: Three.js 0.180 physical glass crescent (transmission +
  iridescence, brand-lighting, orbiting orbs + gold ring), lazily
  imported (326K chunk, 0 references in initial HTML), gated to
  ≥1024px pointer-fine non-reduced-motion devices with artwork
  fallback. Brief-approved headline/supporting copy adopted.
- **Navigation**: floating glass pill (scroll-compacting) + cinematic
  fullscreen mobile menu.
- **Every homepage section** redesigned (bento portfolio, asymmetric
  departments, immersive industries, process orbs, crest halo, glass
  FAQ/team/CTA/footer); `/work` + project pages + `/gallery` upgraded;
  20 inner-page cards moved to frosted glass.
- **Typography**: Montserrat display headlines, Space Grotesk labels,
  Cormorant accents; Cinzel preserved for the logo lockup only.
- **Admin**: controlled glass refinement (sidebar, inputs, dialogs,
  toasts, overview) — no blur behind data, zero behaviour change.
- **Luna AI**: frontend-only preparation (iridescent launcher, chat-style
  glass panel, disabled input, honest "coming soon"). **Not implemented
  as a feature** — no backend, no simulated replies.

Verification: lint ✅ · typecheck ✅ · build ✅ · all routes 200 on a
fresh dev server · enquiry regression ✅. **Screenshots unavailable in
this sandbox (no browser tooling / system libs)** — see `VISUAL_QA.md`
for the honest verification log and remaining risks. Live Supabase
application still pending owner credentials.

## Phase 3 — AI Ecosystem + Telegram Control Center + Integration ✅ code complete (live connections pending owner config)

Built on the preserved Phase 1/2 + Visual Upgrade systems (design, data
contracts, records untouched). **No production deployment was made**
(Phase 4). Nothing below claims a live OpenAI/Telegram/Supabase connection
that was not actually tested.

### Delivered

- **Database (migration `20260101000004_phase3_ai_telegram.sql`):**
  `chat_sessions`, `chat_messages`, `ai_settings` (seeded singleton),
  `ai_usage_logs`, `human_handoff_requests`,
  `telegram_processed_updates`, `telegram_action_confirmations`,
  `telegram_media_uploads`, `telegram_notification_logs`,
  `ai_rate_attempts` + atomic `consume_ai_rate_limit` RPC. RLS everywhere;
  browser roles revoked; service-role only writes; admins read/manage
  chat/settings/usage/handoffs via `is_admin()`. Existing tables/data
  untouched (additive migration only).
- **Luna AI website assistant:** official OpenAI SDK (`openai@5`,
  Responses API, server-only via `src/lib/ai/config.ts`) + streaming SSE
  (`/api/ai/chat`), session resume (`/api/ai/session`), human handoff
  (`/api/ai/handoff`), DB-backed rate limiting (10/min, 120/hr per hashed
  visitor; optional `RATE_LIMIT_HMAC_SECRET`), max 5 tool calls/request,
  usage logging on success/failure/rate-limit/disabled. Exact brief
  welcome message; English + Hinglish-aware; published-content grounding
  with hard rules against invented prices/results/testimonials/guarantees.
- **AI tools (18, strict schemas, no raw SQL):** 9 public
  (`get_agency_information`, `search_services`, `get_service_details`,
  `search_portfolio`, `get_project_details`, `get_faqs`,
  `get_public_contact_information`, consent-gated `create_enquiry`,
  `request_human_handoff`) reading **published** rows only; 9 Telegram-admin
  (recent enquiries, counts, project/gallery search, drafts, draft
  creation, confirmation-only publish requests — the model can never
  publish directly).
- **Chat UI:** the Visual Sprint glass shell is now real — streaming
  replies, typing indicator, persistent history (localStorage visitor id),
  retry, new conversation, quick prompts, human-callback form, mobile
  layout, honest unavailable state with direct human channels when
  unconfigured/paused.
- **AI Manager (`/admin/ai`, protected):** enable/pause, welcome message,
  approved instructions, integration status (booleans only — keys never
  rendered), usage/failure monitoring, conversation transcripts by
  channel, handoff management, and live test responses (same public
  assistant) — all through RLS-authenticated admin reads/actions.
- **Telegram control center (`/api/telegram/webhook`):** webhook-secret
  verification (constant-time), numeric-ID authorization (never
  usernames), private-chat-only enforcement, `update_id` idempotency
  claims. Commands `/start /help /status /leads /stats /projects
  /gallery /drafts /settings` from live DB reads; natural-language owner
  AI on separate `telegram` sessions with admin tools; confirmation-gated
  publishing (15-min, single-use, SHA-256-hashed tokens, requester-bound,
  idempotent execution); media draft workflow (≤20 MB Bot-API limit,
  format/size validation, private draft storage, metadata/category,
  Preview/Edit/Publish/Cancel, publish only after Confirm); enquiry +
  handoff notifications (best-effort — failures never affect submissions;
  delivery logged).
- **Config/hosting readiness:** classified `.env.example` (only used vars),
  `npm run validate:env` (names/status only, never values; exits 1 on
  missing core), `GET /api/health`, `.nvmrc` (Node 22), `Dockerfile` +
  `.dockerignore`, full owner docs (`docs/setup|deployment|security|operations|architecture`).

### Verification (actually executed, this environment)

| Check | Result |
| --- | --- |
| `npm run lint` | ✅ clean |
| `npm run typecheck` | ✅ clean |
| `npm run build` | ✅ success — incl. `/admin/ai` + `/api/ai/chat`, `/api/ai/session`, `/api/ai/handoff`, `/api/telegram/webhook`, `/api/health` |
| Migrations 0001–0004 + pgTAP suites on local PostgreSQL 16.2 (Supabase stubs) | ✅ **Phases 2+3 re-run: 49 + 19 assertions, 0 failures** (exit 0). Only deviation: `create extension` stripped from local copies |
| `npm run validate:env` | ✅ unconfigured → lists 3 core missing, exit 1; dummy-set env → core SET, exit 0; no values printed either way |
| Dev-server smoke (fresh, after restart post-build) | ✅ `/` 200, `/work` 200, `/contact` 200; `/admin/ai` 307 → login (protected); `/api/health` booleans only; `/api/ai/session` honest unavailable; `/api/ai/chat` honest 503; Telegram webhook fail-closed 503 unconfigured; enquiry honeypot 200 / invalid 422 (regression intact) |
| Secret audit | ✅ no secret **values** in client static chunks (only env-var *names* in admin hint copy); home-HTML `sk-…` matches are SVG filter ids; service-role key referenced only in server chunks/routes |
| Live Supabase / OpenAI / Telegram | ⚠️ **Not connected — no owner credentials in sandbox; not claimed** |
| Docker image build | ⚠️ **Not verified** — Docker unavailable in sandbox (Dockerfile written; see `docs/deployment/NODE_HOSTING.md`) |
| Screenshots | ⚠️ still unavailable in sandbox (see `VISUAL_QA.md`); human visual review of the new chat panel pending via live preview |

### Per-feature status

| Feature | Status |
| --- | --- |
| Phase 3 DB migration + RLS (local PostgreSQL execution) | **Implemented and tested (locally)** — live application: *Requires owner configuration* |
| Executable authorization tests (`rls_tests.sql` 49 + `phase3_rls_tests.sql` 19) | **Implemented and tested (locally)** — live-project run pending owner |
| Luna AI web chat (streaming, tools, consent enquiry, handoff, history) | **Implemented but not externally connected** — needs `OPENAI_API_KEY` + live Supabase |
| AI Manager (`/admin/ai`) | **Implemented but not externally connected** — route protection verified; live data pending owner config |
| Telegram commands + natural-language AI | **Implemented but not externally connected** — needs bot token/secret/allowed IDs + public webhook URL |
| Telegram confirmations, media drafts, notifications | **Implemented but not externally connected** — live flows *Not yet verified* (no bot available) |
| Enquiry → Telegram notifications | **Implemented but not externally connected** (best-effort path code-complete) |
| Env validation script + `/api/health` + `.nvmrc` | **Implemented and tested** |
| Dockerfile (Node hosting alternative) | **Implemented but not yet verified** (no Docker in sandbox) |
| Live Supabase project application (0001→0004) | **Requires owner configuration** |
| Live OpenAI key/model, Telegram bot/webhook | **Requires owner configuration** |
| Live end-to-end verification (chat answers, bot publish flow, uploads) | **Not yet verified** — run `docs/operations/GO_LIVE_CHECKLIST.md` on production |
| Production deployment | **Not yet verified** — intentionally deferred to Phase 4 |

Owner next steps: follow `docs/setup/SUPABASE_SETUP.md` (apply 0001→0004,
create admin), `docs/setup/OPENAI_SETUP.md`, `docs/setup/TELEGRAM_SETUP.md`,
then work through `docs/operations/GO_LIVE_CHECKLIST.md` and update this
table with real results.

## Final Master Completion — audit + finalization ✅ code complete (live connections pending owner config)

Full-sprint audit of the actual implementation (not docs): all Phase 1–3
features confirmed present and working in code; gaps below were closed
without removing or replacing working features.

### Closed in this sprint

- **Locked brand direction made visible:** department accents corrected to
  the Part 2 mapping (Digital = electric, Automate = violet, Creative =
  crimson, Growth = gold) in `src/data/services.ts` + migration `0005`;
  `PageHero` gained dept-tinted ambient environments; services-catalogue
  panels, dept-page cards and homepage dept labels now carry their dept
  colour in glows/icons/borders, not just chips.
- **Hero:** exact brief headline (“Digital presence. Intelligent systems.
  Creative growth.”) + supporting sentence; **mobile treatment enriched**
  (colour-washed artwork, animated liquid blob, drifting nebula, floating
  glass) while keeping the no-WebGL-on-mobile rule.
- **Service catalogue completed:** 40 → **68 capabilities** (Digital 16,
  Automate 14, Creative 21, Growth 17) in data + idempotent migration
  `0005_final_catalogue.sql` (28 inserts + 2 accent updates; additive).
  Creative copy now states editing/management uses **client-provided
  footage** (no in-house shooting claim); matching FAQ added.
- **SEO:** project/blog pages emit their own cover as OG/Twitter image
  when available (`buildMetadata` image param).
- **Docs:** `docs/FINAL_HANDOVER.md` (owner runbook incl. custom domain,
  SSL, backups), Vercel custom-domain/backup sections; VISUAL_QA addendum.

### Deliberate decisions (documented, not oversights)

- **No Testimonials module/content:** no genuine, permissioned testimonials
  exist to publish; fabricating any would violate the standing honesty
  rule (homepage/tests conditionals in the brief agree). Revisit only with
  real testimonials (`docs/FINAL_HANDOVER.md` §12.8).
- **No file moves** for the suggested `src/hooks|types|utils` layout:
  `src/lib/types.ts`/`utils.ts`/`repositories.ts` already serve those
  roles with stable imports — moving would be churn without benefit.

### Verification (actually executed, this environment)

| Check | Result |
| --- | --- |
| `npm run lint` / `typecheck` | ✅ clean (see final run below) |
| `npm run build` | ✅ success — 68 service-capability routes generate |
| Migrations 0001–0005 on local PostgreSQL 16.2 | ✅ all apply cleanly; pgTAP **49 + 19 assertions, 0 failures** re-run after 0005 |
| `npm run validate:env` | ✅ (names only; missing-core exit 1 when unconfigured) |
| Route smokes (new hero copy + sample new pages via dev server) | ✅ (see below) |
| Screenshots | ⚠️ **still unavailable** — re-checked: no browser binaries, `libnspr4` absent, apt unreachable. Not claimed. Owner visual pass required (`FINAL_HANDOVER` §12.7) |
| Live Supabase/OpenAI/Telegram/Docker | ⚠️ **not connected / not verified** — no credentials or Docker in sandbox; owner steps documented |

### Final per-feature status

| Area | Status |
| --- | --- |
| Public site, liquid glass, 3D crescent + mobile fallback, dept colour identities | **Implemented and tested (build/routes locally)** — visual screenshot pass *Not yet verified* (owner) |
| Content (hero locked copy, dept/service/FAQ/process/contact copy, footage clarification) | **Implemented** (local data; DB-synced via migration 0005 + admin edits) |
| Service catalogue (68 servicess) | **Implemented and tested (locally)** |
| Portfolio/gallery/Admin CMS (all Phase 2 modules incl. AI Manager) | **Implemented** — live CRUD requires owner Supabase |
| Supabase migrations 0001–0005 + RLS suites | **Implemented and tested (locally)** — live application *Requires owner configuration* |
| Luna AI + Telegram bot | **Implemented but not externally connected** — *Requires owner configuration* |
| Hosting readiness (Vercel/Node/Docker docs, health, env validation) | **Implemented**; Docker build *Not yet verified* |
| Production deployment + custom domain | **Not yet verified** — Phase 4 (runbooks ready) |

## Phase 4 — Final security audit + hardening ✅ code complete; live connection/deployment pending owner

Full code audit (actual source inspected, not docs trusted) followed by
mandatory security fixes. No features removed or replaced; brand identity
unchanged; nothing destructive.

### Security/reliability fixes implemented

- **AI rate limiting (was: visitor-id only — a real bypass):** composite
  DB-atomic checks now apply per-identity hash **and** per-client-IP hash
  (`checkAiRateLimits` in `src/lib/security/rate-limit.ts`), plus a global
  daily budget RPC (`consume_ai_global_budget`, migration `0006`,
  `AI_GLOBAL_DAILY_LIMIT` default 1000) bounding total OpenAI spend across
  web + Telegram. Wired into `/api/ai/chat`, `/api/ai/session` (new), and
  Telegram AI. Identifiers SHA-256/HMAC-hashed; infra failure fails closed.
- **Telegram webhook reliability (was: claim-on-insert — handler failures
  silently lost updates forever):** atomic claim/lease lifecycle
  (`claim_telegram_update`/`complete_telegram_update`/
  `fail_telegram_update`, migration `0006`): 120 s leases block concurrent
  duplicates, failures are recorded (`last_error`) and return 503 for
  Telegram retry (max 5 attempts → `exhausted`), crashed-worker leases are
  reclaimable after expiry. Publishing remains confirmation-gated +
  single-use, so retries cannot double-publish.
- **Server-only enforcement:** `import "server-only"` added to
  `supabase/privileged.ts` (sole reader of `SUPABASE_SERVICE_ROLE_KEY` —
  grep-verified), `supabase/server.ts`, `admin/auth.ts`, `admin/queries.ts`,
  `admin/ai-queries.ts`. Outdated privileged-client comment corrected.
- **Enquiry:** consolidated onto shared HMAC-aware IP hash helpers (was a
  private plain-SHA-256 copy); server-only insertion + anon-INSERT-disabled
  (migration `0003`) re-verified; docs already accurate.

### Reviewed, no change needed (evidence in code/tests)

Admin auth (`getUser()` + `admin_profiles` role check), RLS (98 pgTAP
assertions incl. new RPC privilege revokes), media publish guards
(published + public-bucket enforced server-side), confirmation tokens
(hashed, 15-min expiry, single-use, requester-bound), webhook secret
(constant-time compare), API Zod validation, log hygiene (error codes/
opaque ids only — no payloads, emails, IPs, or secrets).

### Verification actually executed (this environment)

| Check | Result |
| --- | --- |
| `npm ci --legacy-peer-deps` | ✅ exit 0 |
| `npm run lint` / `typecheck` | ✅ clean |
| `npm run build` | ✅ success; Three.js lazy chunk absent from initial HTML (re-verified) |
| `npm run validate:env` | ✅ correctly reports 3 core missing (+ HMAC warning) when unconfigured |
| Migrations 0001–0006 local PostgreSQL 16.2 + pgTAP | ✅ **49 + 19 + 30 = 98 assertions, 0 failures** |
| Route smokes (prod build + dev) | ✅ static/admin/health 200s; `/admin` 307→login; all **68 capability routes 200**; sitemap 103 URLs; robots OK |
| SEO/link audit (programmatic) | ✅ title/description/canonical/OG/JSON-LD on sampled route types; **101 internal links, 0 broken** |
| API honesty (unconfigured) | ✅ webhook 503 `telegram_not_configured`; chat 503 honest unavailable; honeypot fake-success; health booleans-only |
| Secret hygiene | ✅ tracked-files scan clean; env-code-vs-example diff clean (alias documented); client chunks contain no secret values |
| Screenshots / Lighthouse | ⚠️ **Unavailable — attempted and failed** (Playwright CDN blocked by sandbox allowlist; no browser binary). Visual QA + Core Web Vitals = *Not yet verified* (owner pass). No scores claimed |
| Live Supabase/OpenAI/Telegram | ⚠️ **Not connected** — zero credentials in environment (verified by name). Owner setup per `FINAL_HANDOVER.md` |
| Deployment / domain / Docker build | ⚠️ **Not performed / not verified** — no Vercel credentials or Docker in sandbox. Pre-flight verified (gitignore, env, build, Node 22); runbooks ready |

### Content/business audit (Part 7)

Positioning verified (“premium digital growth, technology, creative and
automation studio” in config + About). All four departments cover the
brief's scope lists (Digital: sites/apps/software/dashboards/e-commerce/
CRM/platforms; Automate: assistants/chatbots/WhatsApp/workflows/
integrations; Creative: strategy/editing/graphics/captions/scheduling/
publishing; Growth: local SEO/GBP/ads/leads/conversion/analytics).
Portfolio live URLs are well-formed verified domains but **unreachable
from this sandbox** (egress allowlist) — owner spot-check required. No
testimonials/metrics were invented; no in-house shooting is advertised.

### Final feature classification

| Area | Classification |
| --- | --- |
| Public site (all routes, SEO, liquid glass, dept colours) | **Implemented and tested** (build/routes/links locally) — visual appearance *Not yet visually verified* |
| Mobile/responsive + accessibility | **Implemented** (code audit clean) — device/render pass *Not yet visually verified* |
| Admin CMS + auth + media publishing | **Implemented and tested (locally)** — live use *Requires owner configuration* |
| Supabase schema/RLS (migrations 0001–0006) | **Implemented and tested (locally, 98 pgTAP)** — live application *Requires owner configuration* |
| Luna AI + spend guards | **Implemented** (rate-limit/budget logic + RPCs locally tested) — real API *Requires owner configuration* |
| Telegram bot + reliability lifecycle | **Implemented** (lifecycle RPCs locally tested; webhook paths reviewed/smoked unconfigured) — real bot *Requires owner configuration* |
| Hosting readiness (Vercel/Node/Docker docs, health, env) | **Implemented** — deployment *Not yet verified*; Docker build *Not yet verified* |
| Production deployment + custom domain/SSL | **Blocked on owner** — no credentials/registrar access in sandbox; exact runbooks in `docs/FINAL_HANDOVER.md` §9–10 |

## Explicitly NOT in Phase 2 (per brief; historical — superseded by Phase 3 above)

OpenAI / Luna AI chatbot · Telegram bot, notifications or uploads were
Phase 2 non-goals, implemented in Phase 3 (see section above).
Integration points used then: `src/services/enquiry.ts`, upload widget
provider seam documented in `docs/SUPABASE_SETUP.md` §7.

## Known content note

Portfolio categories *AI & Automation*, *Social Media* and *Video Editing*
currently have no verified public case studies; their public filters show an
honest empty state. They can be populated from the admin CMS without code
changes. AI/social/video **services** are fully built.
