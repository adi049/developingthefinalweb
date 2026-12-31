import type { Project } from "@/lib/types";

/**
 * Verified live projects, carried over from the studio's existing portfolio
 * data (adi049/ManagedByLuna `src/data/site.ts`). External URLs are the
 * published production addresses. Covers are CSS-composed brand visuals —
 * no fabricated screenshots, client metrics or outcome claims.
 */
/**
 * Seed category labels (Phase 2: these become rows in `portfolio_categories`).
 * SEO-friendly public filter labels; project rows keep their verified
 * descriptive label (e.g. "Live Website") in `categoryLabel`.
 */
export const SEED_PROJECT_CATEGORIES: { slug: string; label: string }[] = [
  { slug: "websites", label: "Websites" },
  { slug: "apps-software", label: "Apps & Software" },
  { slug: "ai-automation", label: "AI & Automation" },
  { slug: "social-media", label: "Social Media" },
  { slug: "video-editing", label: "Video Editing" },
  { slug: "branding-design", label: "Branding & Design" },
];

export const PROJECTS: Project[] = [
  {
    slug: "urvi",
    title: "URVI",
    categorySlug: "websites",
    categoryLabel: "Live Website",
    industry: "Makeup Artistry & Academy",
    description:
      "A live website for URVI — the online home of a bridal makeup artistry studio and professional academy, presenting looks, training and appointments with editorial care.",
    scope: ["Web design", "Responsive development", "Visual identity alignment"],
    cover: { src: "/images/luna-crescent.jpg", alt: "Managed By Luna crescent brand artwork in deep cosmic tones" },
    externalUrl: "https://adi049.github.io/urvi/",
    featured: true,
    hue: 280,
  },
  {
    slug: "ansh-makeovers",
    title: "ANSH MAKEOVERS",
    categorySlug: "websites",
    categoryLabel: "Beauty / Creative Website",
    industry: "Beauty & Makeovers",
    description:
      "A beauty-focused website for Ansh Makeovers, presenting services and portfolio work in a polished, mobile-first experience.",
    scope: ["Beauty website design", "Portfolio presentation", "Enquiry pathways"],
    cover: { src: "/images/luna-crescent.jpg", alt: "Managed By Luna crescent brand artwork in deep cosmic tones" },
    externalUrl: "https://anshmakeovers.com/",
    featured: true,
    hue: 340,
  },
  {
    slug: "24seven-library-management",
    title: "24SEVEN LIBRARY MANAGEMENT",
    categorySlug: "apps-software",
    categoryLabel: "Education / Management Platform",
    industry: "Education",
    description:
      "The digital platform experience behind 24Seven Library's online presence — branch plans, membership enquiries and day-to-day member information presented through one live destination.",
    scope: ["Platform interface", "Management workflows", "Responsive web app"],
    cover: { src: "/images/luna-crescent.jpg", alt: "Managed By Luna crescent brand artwork in deep cosmic tones" },
    externalUrl: "https://24sevenlibrary.in/",
    featured: true,
    hue: 220,
  },
  {
    slug: "skin-revital",
    title: "SKIN REVITAL",
    categorySlug: "websites",
    categoryLabel: "Wellness / Aesthetic Website",
    industry: "Wellness & Aesthetics",
    description:
      "A calm, premium website for Skin Revital in the wellness and aesthetics space — clarity and trust first, decoration second.",
    scope: ["Website design", "Service presentation", "Booking enquiry focus"],
    cover: { src: "/images/luna-crescent.jpg", alt: "Managed By Luna crescent brand artwork in deep cosmic tones" },
    externalUrl: "https://skinrevital.in/",
    hue: 160,
  },
  {
    slug: "24seven-library",
    title: "24SEVEN LIBRARY",
    categorySlug: "websites",
    categoryLabel: "Education Platform Website",
    industry: "Education",
    description:
      "The public-facing website for 24Seven Library — introducing the library, its membership model and its everyday usefulness to students.",
    scope: ["Public website", "Information architecture", "Enquiry & membership flows"],
    cover: { src: "/images/luna-crescent.jpg", alt: "Managed By Luna crescent brand artwork in deep cosmic tones" },
    externalUrl: "https://24sevenlibrary.in/",
    hue: 200,
  },
  {
    slug: "the-dental-point",
    title: "THE DENTAL POINT",
    categorySlug: "websites",
    categoryLabel: "Healthcare / Clinic Website",
    industry: "Healthcare & Clinics",
    description:
      "A clinic website for The Dental Point — services, trust signals and appointment enquiry presented clearly for patients.",
    scope: ["Clinic website", "Service pages", "Appointment enquiry"],
    cover: { src: "/images/luna-crescent.jpg", alt: "Managed By Luna crescent brand artwork in deep cosmic tones" },
    externalUrl: "https://thedentalpoint.org/",
    hue: 190,
  },
  {
    slug: "new-rpl",
    title: "NEW RPL",
    categorySlug: "branding-design",
    categoryLabel: "Digital / Experimental",
    industry: "Digital Brand",
    description:
      "An experimental digital experience for New RPL — exploring how far a small brand can push interaction and visual character online.",
    scope: ["Creative web experience", "Interaction design", "Visual experiments"],
    cover: { src: "/images/luna-crescent.jpg", alt: "Managed By Luna crescent brand artwork in deep cosmic tones" },
    externalUrl: "https://adi049.github.io/newRPL/",
    hue: 40,
  },
  {
    slug: "damandeep-kaur",
    title: "DAMANDEEP KAUR",
    categorySlug: "websites",
    categoryLabel: "Personal / Portfolio Website",
    industry: "Personal Portfolio",
    description:
      "A personal portfolio website for Damandeep Kaur — a focused presentation of identity, work and presence in a single elegant scroll.",
    scope: ["Portfolio design", "Responsive build", "Personal branding alignment"],
    cover: { src: "/images/luna-crescent.jpg", alt: "Managed By Luna crescent brand artwork in deep cosmic tones" },
    externalUrl: "https://damandeepkaur.in/",
    hue: 300,
  },
];

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}
