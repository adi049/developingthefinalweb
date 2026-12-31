/**
 * Lunar imagery assignments (Lunar Experience, Parts 9–10).
 *
 * Each department gets a distinct genuine lunar photograph (Unsplash
 * License — see ASSET_CREDITS.md) presented in the PageHero circular
 * composition, plus one relevant feature image shown as an editorial
 * figure on the department page. Presentation constants only; all
 * copy/data stays in the CMS repositories.
 *
 * Feature honesty: Digital and Automate are custom generated artwork
 * (labelled "illustrative artwork" in captions — never presented as a
 * client interface); Creative and Growth are Unsplash photographs.
 */
export const DEPT_LUNAR_IMAGES: Record<string, { src: string; alt: string }> = {
  "luna-digital": {
    src: "/images/lunar/moon-terminator.webp",
    alt: "Close-up photograph of the Moon's cratered surface along the terminator line between light and shadow",
  },
  "luna-automate": {
    src: "/images/lunar/gibbous-moon-disc.webp",
    alt: "Photograph of the waxing gibbous Moon against a black sky, detailed maria and highlands",
  },
  "luna-creative": {
    src: "/images/lunar/full-moon-disc.webp",
    alt: "Photograph of the full Moon showing dark lunar maria and bright cratered highlands",
  },
  "luna-growth": {
    src: "/images/lunar/moon-surface-texture.webp",
    alt: "Lunar surface relief texture with craters and dark basalt plains (generated artwork)",
  },
};

/** Relevant feature imagery per department (Part 10) with honest captions. */
export const DEPT_FEATURE_IMAGES: Record<
  string,
  { src: string; alt: string; caption: string; portrait?: boolean }
> = {
  "luna-digital": {
    src: "/images/features/digital-website.webp",
    alt: "A silver laptop on a dark marble desk displaying an elegant moonlit website design, beside a brass desk lamp",
    caption: "Illustrative artwork — the kind of composed, moonlit website presence Luna Digital builds.",
  },
  "luna-automate": {
    src: "/images/features/automate-assistant.webp",
    alt: "A smartphone with violet-blue glass chat bubbles and a crescent-moon assistant avatar, ringed by a thin orbit of light against the Moon",
    caption: "Illustrative artwork — Luna Automate assistants that answer, qualify and follow up around the clock.",
    portrait: true,
  },
  "luna-creative": {
    src: "/images/features/creative-editing.webp",
    alt: "Close-up of a video editing timeline with clips, playhead and audio waveforms on a dark workstation screen",
    caption: "Photograph — reel and video editing timelines: cuts, transitions, hooks, subtitles and music sync, shaped by Luna Creative.",
  },
  "luna-growth": {
    src: "/images/features/growth-analytics.webp",
    alt: "A laptop screen showing dark web-analytics charts: page load, bounce rate, sessions and page views",
    caption: "Photograph — the analytics views Luna Growth watches: speed, sessions and conversion signals in one place.",
  },
};
