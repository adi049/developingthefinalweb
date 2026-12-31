# PHASE STATUS — MANAGED BY LUNA

_Last updated: 2026-12-31 · Branch: `arena/e4a04a89-developingthefinalweb`_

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

## Explicitly NOT in Phase 2 (per brief)

OpenAI / Luna AI chatbot · Telegram bot, notifications or uploads. Clean
integration points only (`src/services/enquiry.ts`, upload widget provider
seam documented in `docs/SUPABASE_SETUP.md` §7).

## Known content note

Portfolio categories *AI & Automation*, *Social Media* and *Video Editing*
currently have no verified public case studies; their public filters show an
honest empty state. They can be populated from the admin CMS without code
changes. AI/social/video **services** are fully built.
