# Design System — MANAGED BY LUNA

All tokens live in `src/app/globals.css` (`@theme` + `:root` CSS variables).
Components must consume tokens, never hardcode brand hex values.

## Brand palette (extracted from the original crest, favicon & cosmic artwork)

| Token | Value | Source / role |
| --- | --- | --- |
| `--color-abyss` | `#030206` | Logo field — dark cinematic surfaces |
| `--color-abyss-2` | `#0a0714` | Raised dark surface |
| `--color-ivory` | `#faf7f1` | Light premium page base |
| `--color-ivory-2` | `#f3eee4` | Secondary light surface |
| `--color-surface` | `#fffdf9` | Cards on ivory |
| `--color-ink` | `#1c1626` | Primary text (abyss-derived) |
| `--color-ink-soft` | `#4a4258` | Secondary text |
| `--color-gold` | `#b8862b` | Champagne gold (accessible on light) |
| `--color-gold-bright` | `#d4af37` | Crest gold (on dark) |
| `--color-gold-pale` | `#fde68a` | Gold highlights |
| `--color-crimson` | `#9f1239` | Rose/crimson — nebula + accents |
| `--color-royal` | `#4c1d95` | Violet — nebula + glows |
| `--color-electric` | `#2563eb` | Rim-blue accent |

### Gradients

- `--gradient-gold-text` — metallic gold lettering (light surfaces)
- `--gradient-luna-silver` — platinum-silver lettering from the source CSS
- `--gradient-brand-mesh` — crimson/violet/blue/gold nebula (dark sections)
- `--gradient-ivory-mesh` — whisper version for light sections

### Typography

| Role | Font | Use |
| --- | --- | --- |
| `font-display` | Cinzel | Headings, wordmark, buttons (uppercase, tracked) |
| `font-serif` | Cormorant Garamond | Editorial quotes & pull-lines (italic) |
| `font-sans` | Montserrat Variable | Body/UI |
| `font-mono` | Space Grotesk | Labels, indices, metadata |

All fonts are **self-hosted via Fontsource** (no Google Fonts requests):
see imports in `src/app/layout.tsx`.

### Radii, shadows, motion

- `--radius-card: 1.25rem`, `--radius-pill: 999px`
- `--shadow-lift`, `--shadow-gold`, `--shadow-glass-dark`
- `--ease-luna: cubic-bezier(0.22, 1, 0.36, 1)`, `--duration-luna: 700ms`

## Signature treatments

- **Glassmorphism:** `.glass-light` / `.glass-dark` (frosted, saturated blur, inner highlight) — used sparingly: floating actions, chips, dark cards.
- **Liquid sheen:** `.liquid-sheen` sweep on primary buttons/cards (hover/focus only).
- **Metallic text:** `.text-gold-gradient`, `.text-silver-gradient`, `.text-champagne-gradient`.
- **Portrait grade:** `.portrait-grade` vignette/atmosphere overlay — CSS only, faces untouched.
- **Marquee:** `.animate-marquee` + `.marquee-mask`, CSS-driven, pauses under reduced motion.
- **Ambient:** `.animate-drift`, `.animate-float`, `.animate-twinkle`, `.animate-kenburns` — all disabled by the global reduced-motion rule.
- **Noise:** `.noise-overlay::after` film grain on dark sections.

## Light/dark rhythm

Light ivory base → dark hero → light content → dark footer. The abyss surfaces
carry the crest/crescent artwork; light surfaces carry reading content. This
preserves the original dark identity while meeting the "light premium base"
brief.

## Accessibility rules baked in

- `:focus-visible` gold outline globally; skip-link to `#main-content`.
- Global `prefers-reduced-motion` kill-switch (animations/transitions ~0ms).
- No hover-only functionality; all controls are real links/buttons ≥44px targets.
- Body text contrast: ink `#1c1626` on ivory (AAA); gold text only for large/display or dark-surface use.


## Addendum — Luna Liquid Experience (2026-12-31)

The visual system evolved into a layered liquid-glass language while
preserving the brand palette (abyss, ivory, champagne gold, crimson,
violet, electric) and the crest/logo lockup:

- **Glass recipe** (`src/app/globals.css`, `@layer components`):
  tint gradient + light diffusion + `backdrop-filter` blur/saturate +
  masked specular edge + inner reflection + depth shadow. Variants:
  `glass-frosted` (light), `glass-crystal`, `glass-liquid` (chromatic
  rim), `glass-iridescent` (animated pearl). Legacy `glass-light` /
  `glass-dark` were upgraded in place.
- **Components**: `src/components/glass/` (panels, cards, buttons,
  badges, modal, tooltip, inputs, floating elements, tilt/magnetic).
- **Water**: SVG turbulence displacement (`#luna-liquid`) on decorative
  layers only; blob morphs; press ripples.
- **3D hero**: Three.js physical glass crescent in
  `src/components/three/liquid-crescent.tsx` — lazy, desktop-gated,
  artwork fallback.
- **Type**: Montserrat display · Space Grotesk labels · Cormorant
  accents · Cinzel reserved for the logo lockup.
- Full audit + verification log: `VISUAL_QA.md`.
