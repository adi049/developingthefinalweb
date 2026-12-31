# Phase 1 — Project Inspection Findings

_Recorded before implementation, as required. Inspection date: 2026-12-31._

## 1. Target repository (`adi049/developingthefinalweb`)

- Branch: `arena/e4a04a89-developingthefinalweb` (from `main` @ `5a39933`).
- Contents: a single `README.md` ("# developingthefinalweb"). No framework, no
  dependencies, no assets, no errors — an effectively empty repository.
- Toolchain available in the environment: Node.js v22.22.3, npm 10.9.8.

## 2. Existing Managed By Luna implementation (source of brand assets)

The studio's existing public website lives in a sibling GitHub repository,
`adi049/ManagedByLuna`. It is a Vite + React 19 + TypeScript SPA using
`react-router-dom` (HashRouter), Tailwind CSS v4 (`@tailwindcss/vite`),
`lucide-react`, CLSX and `tailwind-merge`, deployed to GitHub Pages with
`viteSingleFile`.

Because the locked Phase 1 stack is **Next.js App Router + TypeScript +
Tailwind**, the existing SPA cannot be reused as the application shell:
HashRouter URLs (`/#/about`) conflict with the requirement for clean URLs,
server components, the App Router sitemap/metadata APIs and Phase 2 backend
separation. The correct action — rather than rewriting a working visual
identity — is to **carry over the verified brand assets, copy and data** into
a new Next.js foundation, preserving the identity while replacing only the
framework shell. No existing working functionality is deleted from its
original repository; this repo is additive.

### Assets carried over (optimized copies in `public/`)

| Asset | Original | Used in Phase 1 as |
| --- | --- | --- |
| `managed_by_luna_logo.png` (1254×1254) | Gold crest: crescent + intertwined M, 4-point star, "MANAGED BY LUNA", tagline "IDEAS • STRATEGY • GROWTH" on near-black | `images/logo-512.jpg` / `logo-256.jpg` (resized, −98% weight), header, footer, OG fallback |
| `luna_hero_artifact.png` (1024×1536) | Faceted glass crescent on cosmic crimson/violet/blue nebula | `images/luna-crescent.jpg` (900px) — hero composition |
| `og-image.jpg` (1729×910) | Crest lockup on cosmic background | `images/og-image.jpg` (1200×632) — Open Graph |
| `favicon.svg` | Gold crescent/M/star seal | `public/favicon.svg` + `app/icon.svg` |
| `images/team/aaditya.jpg`, `anupama.jpg`, `sanjukta.jpg` | Real team portraits with role titles baked in | Team sections, cropped with CSS only (`object-position`), never face-altered |

### Verified facts extracted (used exactly, nothing invented)

- **Contact:** phone `+91 93118 57277` · tel `+919311857277` ·
  WhatsApp `https://wa.me/919311857277` · email `managedbyluna@gmail.com` ·
  site `https://managedbyluna.com`.
- **Not verified anywhere:** postal address, Instagram/other social URLs.
  Phase 1 therefore configures them as `null` in `src/config/site.ts` and
  renders no links for them (per brief §14).
- **Team (names, roles, focus areas from the source site):**
  - Aaditya Kumar — Frontend Developer · Website Maker (B.Tech Student · Footballer)
  - Anupama Das — The Creator · Strategy Planner (Life Science Student · Kathak Dancer · Kathak Teacher)
  - Sanjukta — Photographer · Editor
- **Live projects (8 verified external URLs):** URVI, ANSH MAKEOVERS,
  24SEVEN LIBRARY MANAGEMENT, SKIN REVITAL, 24SEVEN LIBRARY, THE DENTAL
  POINT, NEW RPL, DAMANDEEP KAUR. Note: the last-but-one pair share one URL
  (24sevenlibrary.in) in the source data; both entries are preserved as
  published rather than silently merged.
- **Copy preserved/adapted:** "Ideas • Strategy • Growth" tagline; "Not just
  a digital agency. A creative system." positioning; social-media service
  lists and workflow from `src/data/social.ts`; website-type list.

### No-fabrication audit of the source site

The source site publishes **no client metrics, testimonials, pricing, phone
statistics or invented results**. Phase 1 keeps that standard: no fabricated
numbers anywhere. Where results language is tempting (case studies, blog),
copy is written around scope, deliverables and process instead.

## 3. Original brand palette (extracted from logo, favicon, CSS and imagery)

- **Abyss** `#030206` — logo/hero field (near-black blue-violet).
- **Champagne gold** `#d4af37`, highlight `#fde68a`, deep `#b45309` — crest metal.
- **Platinum silver** `#e2e8f0` → `#94a3b8` — metallic "LUNA" lettering.
- **Crimson rose** `#881337` / `#be123c` — nebula + selection colour in source CSS.
- **Royal violet** `#4c1d95` / `#6d28d9` — nebula + glows.
- **Electric rim blue** `#3b82f6` family — logo rim light.
- **Typography:** Cinzel (display caps serif), Cormorant Garamond (editorial
  italic serif), Montserrat (sans), Space Grotesk (mono-style accents).

### Design-token interpretation for Phase 1

The brief (§3) requires a **light premium base** while preserving the brand.
Resolution: the site uses a warm ivory/champagne light surface system
(`#faf8f4` page, `#17131f` ink derived from the abyss) for content pages, with
the original abyss/gold/crimson/violet identity carried into dark cinematic
sections (hero backdrop, footer, CTA bands, case-study covers) where the
crest and crescent artwork live. All colours are centralized as CSS variables
in `src/app/globals.css` and documented in `docs/DESIGN_SYSTEM.md`.

## 4. Structural problems in the source implementation (not carried over)

1. **HashRouter** — URLs are not clean/shareable and hurt SEO; replaced by
   real App Router routes.
2. **Single-file build** (`vite-plugin-singlefile`) — no code-splitting,
   no `next/image` optimization; replaced by standard Next.js output.
3. **Client-only SEO** (`SeoManager` mutating DOM title/meta) — replaced by
   per-route Metadata API + generated sitemap/robots.
4. **Hardcoded data inside components** and duplicated project lists
   (`PROJECTS` vs `WEBSITE_PROJECTS`) — replaced by one typed data layer +
   repository abstraction (`src/data/`, `src/lib/repositories.ts`).
5. **Base path `/ManagedByLuna/`** tied to GitHub Pages sub-path — Phase 1
   targets the canonical domain `https://managedbyluna.com` from the source
   `index.html`/sitemap.
6. **Sound engine / cinematic intro gating content** behind interaction —
   replaced by a lightweight, skippable page-transition system that never
   blocks content or navigation, with full `prefers-reduced-motion` support.
7. **Inquiry form with no transport** — Phase 1 keeps the form but routes it
   through an explicit submission-service interface that honestly reports
   "not connected yet" instead of implying a save occurred (brief §13).

## 5. Decision

Initialize this empty repository as a Next.js (App Router) + TypeScript +
Tailwind CSS v4 project, import the verified assets/data/copy above, and
build the complete Phase 1 public site per the brief. See
`PHASE_STATUS.md` for the completion record.
