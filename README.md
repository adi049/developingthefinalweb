# MANAGED BY LUNA — Official Website (Phase 1)

A premium public website for **Managed By Luna** — a digital growth, technology,
creative and automation studio. Built with **Next.js (App Router) + TypeScript +
Tailwind CSS v4**, with a typed data layer and repository abstractions ready for
the Phase 2 Supabase backend.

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
- `/contact` — enquiry form (validated; honestly reports Phase-1 non-storage), verified direct channels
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
  lib/            types, repositories (Phase-2 seam), seo helpers, utils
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

See [`.env.example`](.env.example). Phase 1 needs no secrets;
`NEXT_PUBLIC_SITE_URL` defaults to `https://managedbyluna.com`.

## Phase boundaries (per brief)

Phase 1 is the public frontend only. Authentication, admin backend, database
migrations, Telegram/OpenAI integrations and enquiry storage arrive in later
phases behind the interfaces already in place (`src/lib/repositories.ts`,
`src/services/enquiry.ts`, `src/config/site.ts`).
