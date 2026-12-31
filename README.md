# MANAGED BY LUNA — Official Website (Phase 2)

A premium public website for **Managed By Luna** — a digital growth, technology,
creative and automation studio. Built with **Next.js (App Router) + TypeScript +
Tailwind CSS v4**, backed by **Supabase (Postgres + Auth + Storage)** with a
typed repository layer and a secure, database-driven admin control centre.
See [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md) for setup.

> Brand assets, verified contact details, team information and the live-project
> portfolio were carried over from the studio's existing site
> (`adi049/ManagedByLuna`). See [`docs/PROJECT_INSPECTION.md`](docs/PROJECT_INSPECTION.md)
> for the full findings, and [`PHASE_STATUS.md`](PHASE_STATUS.md) for what was
> delivered and what Phase 2 integrates next.

## Quick start

```bash
npm install
cp .env.example .env.local   # optional — sensible defaults built in
npm run dev                  # http://localhost:3000
```

## Commands

| Command             | Purpose                                     |
| ------------------- | ------------------------------------------- |
| `npm run dev`       | Development server                          |
| `npm run build`     | Production build (80 static routes)         |
| `npm run start`     | Serve the production build                  |
| `npm run lint`      | ESLint (Next.js core-web-vitals + TS)       |
| `npm run typecheck` | Strict TypeScript check (`tsc --noEmit`)    |

## Routes

- `/` — Home (hero, marquee, departments, selected work, process, industries, why Luna, team, FAQ, CTA)
- `/about` — studio story, beliefs, capabilities, team, approach
- `/services` — catalogue of 4 departments / 40 services
- `/services/[department]` — department pages (luna-digital, luna-automate, luna-creative, luna-growth)
- `/services/[department]/[capability]` — 40 individual service pages
- `/work` + `/work/[slug]` — portfolio with filters/search + case studies (verified live projects)
- `/industries` + `/industries/[slug]` — six industry guides
- `/process` — interactive project journey
- `/insights` + `/insights/[slug]` — editorial blog with filters, reading time, related articles
- `/gallery` — public media gallery (published library media + external videos, lightbox)
- `/admin/login` — administrator sign-in (hidden entry: click/tap the site logo 4× quickly)
- `/admin/*` — control centre: overview, inquiries, projects, categories, media library, gallery, services, blog, FAQs, team, settings, activity logs (database admins only)
- `/contact` — enquiry form persisted to Supabase `inquiries` (written **only** by the server-side enquiry route via a service-role client — anonymous browsers have no direct access; DB-backed rate limiting, honest error states)
- `/privacy`, `/terms` — legal pages
- `/sitemap.xml`, `/robots.txt` — generated SEO files

## Architecture

```
src/
  app/            Routes (App Router), layout, globals.css (design tokens)
  components/
    ui/           shadcn/ui-style primitives (Button + CVA, SectionHeading)
    layout/       Header (+mobile menu), Footer, Logo, floating actions, WhatsApp icon
    motion/       Reveal/MaskReveal, Marquee
    sections/     PageHero, CtaBand, FAQ accordion, Team, ProcessTimeline, EnquiryForm, PostFilter
    work/         ProjectCover/Card/Gallery (filterable portfolio)
  config/site.ts  Single source of truth: brand, verified contact, socials (null until verified)
  data/           Typed content: services, projects, industries, posts, team, process, faq
  lib/            types, repositories (Supabase-backed), supabase clients, admin (auth/queries/actions)
  app/admin/      Login + protected control centre (route group)
supabase/         Migrations (schema+RLS+buckets, seed, server-only enquiries) and executable pgTAP RLS tests
  services/       EnquiryService interface + Phase 1 stub implementation
public/images/    Optimized brand assets (crest, crescent artwork, OG image, team portraits)
docs/             Inspection findings + design system documentation
PHASE_STATUS.md   Phase 1 completion record & Phase 2 readiness
```

**Data-flow rule:** components never hardcode content. Pages read through
`src/lib/repositories.ts`; Phase 2 swaps the local implementations for Supabase
queries behind identical interfaces — no UI changes required.

## Design system

Tokens (colours extracted from the original crest artwork, typography, radii,
shadows, motion) are centralized in `src/app/globals.css`. Full documentation:
[`docs/DESIGN_SYSTEM.md`](docs/DESIGN_SYSTEM.md).

Brand highlights: abyss `#030206`, champagne gold `#b8862b/#d4af37`, crimson
`#9f1239`, royal violet `#4c1d95`, ivory `#faf7f1`. Light premium surfaces with
dark cinematic sections carrying the crest artwork. Fonts (Cinzel, Cormorant
Garamond, Montserrat, Space Grotesk) are self-hosted via Fontsource.

## Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | no | Canonical URL (default https://managedbyluna.com) |
| `NEXT_PUBLIC_SUPABASE_URL` | **Phase 2** | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Phase 2** | Publishable (anon) key — safe only because RLS governs every table. Legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` also accepted. |
| `SUPABASE_SERVICE_ROLE_KEY` | **Phase 2** | Service-role secret — **server-only**, used exclusively by `POST /api/enquiry`. Never `NEXT_PUBLIC_`, never in browser code. |

Copy `.env.example` to `.env.local`; never commit real values. Without
Supabase env vars, development falls back to local seed data (`src/data/*`)
while production renders empty content with a loud log — by design, never
silent stale data. The service-role key exists **only** in server-side
environment variables (`src/lib/supabase/privileged.ts`, imported solely by
the enquiry route); the admin dashboard always uses normal authenticated
sessions + RLS. See [`docs/SUPABASE_SETUP.md`](docs/SUPABASE_SETUP.md).

## Phase boundaries (per brief)

Phase 1 is the public frontend only. Authentication, admin backend, database
migrations, Telegram/OpenAI integrations and enquiry storage arrive in later
phases behind the interfaces already in place (`src/lib/repositories.ts`,
`src/services/enquiry.ts`, `src/config/site.ts`).
