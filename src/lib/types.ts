/**
 * Typed content models for the whole public site.
 * These types are the contract between content data, the repository layer
 * and the UI — Phase 2 (Supabase) implements the same shapes from queries.
 */

export type DepartmentSlug = "luna-digital" | "luna-automate" | "luna-creative" | "luna-growth";

export interface Department {
  slug: DepartmentSlug;
  index: string;
  name: string;
  shortName: string;
  title: string;
  strapline: string;
  description: string;
  capabilities: ServiceCapability[];
  accent: "gold" | "crimson" | "violet" | "electric";
}

export interface ServiceCapability {
  slug: string;
  title: string;
  summary: string;
  deliverables: string[];
}

export type ProjectCategory =
  | "websites"
  | "apps-software"
  | "ai-automation"
  | "social-media"
  | "video-editing"
  | "branding-design";

export interface MediaAsset {
  src: string;
  alt: string;
  width?: number;
  height?: number;
}

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  categoryLabel: string;
  industry: string;
  description: string;
  scope: string[];
  cover: MediaAsset;
  externalUrl: string;
  featured?: boolean;
  /** Gradient seed for CSS-composed covers (see ProjectCover). */
  hue: number;
}

export interface TeamMember {
  slug: string;
  name: string;
  displayName: string;
  roles: string[];
  credentialLine: string;
  bio: string;
  focus: string[];
  stack?: string[];
  photo: MediaAsset;
  objectPosition: string;
  epithet: string;
}

export interface Industry {
  slug: string;
  title: string;
  shortTitle: string;
  summary: string;
  challenges: string[];
  solutions: { title: string; detail: string }[];
  recommendedServices: { label: string; href: string }[];
  workflow: string[];
  accent: "gold" | "crimson" | "violet" | "electric";
}

export interface ProcessStep {
  index: string;
  title: string;
  detail: string;
  deliverables: string[];
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  publishedAt: string;
  author: string;
  /** Plain-text-ish paragraphs; `## ` prefix = subheading, `- ` = list item. */
  body: string[];
  featured?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}
