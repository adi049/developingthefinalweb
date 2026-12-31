/**
 * Centralized site configuration — single source of truth.
 * Every value below is VERIFIED from the studio's existing public assets
 * (adi049/ManagedByLuna). Unverified values stay `null` and render nothing,
 * rather than inventing plausible-looking contact details.
 */
export const siteConfig = {
  name: "Managed By Luna",
  legalName: "Managed By Luna",
  acronym: "LUNA",
  tagline: "Ideas • Strategy • Growth",
  positioning: "A premium digital growth, technology, creative and automation studio.",
  description:
    "Managed By Luna creates premium websites, manages social media, develops creative content and supports digital growth for modern businesses.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://managedbyluna.com",
  locale: "en_IN",
  logo: "/images/logo-512.jpg",
  logoSmall: "/images/logo-256.jpg",
  ogImage: "/images/og-image.jpg",
  favicon: "/favicon.svg",
  crescentArtwork: "/images/luna-crescent.jpg",

  contact: {
    phoneDisplay: "+91 93118 57277",
    phoneTel: "+919311857277",
    whatsapp: "https://wa.me/919311857277",
    email: "managedbyluna@gmail.com",
    /** No verified postal address exists in source assets — do not invent one. */
    address: null as string | null,
  },

  /**
   * Social profiles render ONLY when a verified official URL is configured.
   * None is published in the current source assets, so all stay null in
   * Phase 1 (brief §14). Phase 2/brand update: fill these in one place.
   */
  socials: {
    instagram: null as string | null,
    facebook: null as string | null,
    linkedin: null as string | null,
    x: null as string | null,
    youtube: null as string | null,
  },

  /** Luna AI website assistant (Phase 3). Availability is decided server-side
   *  by OPENAI_API_KEY + the ai_settings row; the panel degrades honestly. */
  aiAssistant: {
    enabled: true,
    label: "Luna Assistant",
    note: "Hi, welcome to Managed By Luna. I'm Luna AI. What are you looking to build, improve or automate?",
  },
} as const;

export type SiteConfig = typeof siteConfig;

/** Verified defaults used when the `site_settings` row is absent (pre-migration dev + resilient fallback). */
export const DEFAULT_SETTINGS = {
  phoneDisplay: siteConfig.contact.phoneDisplay,
  phoneTel: siteConfig.contact.phoneTel,
  whatsapp: siteConfig.contact.whatsapp,
  email: siteConfig.contact.email,
  description: siteConfig.description,
  footerNote: "Creative digital presence. Quietly precise.",
  instagram: siteConfig.socials.instagram,
  facebook: siteConfig.socials.facebook,
  linkedin: siteConfig.socials.linkedin,
  x: siteConfig.socials.x,
  youtube: siteConfig.socials.youtube,
};
