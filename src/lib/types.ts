/**
 * Typed content models — contract between UI, repositories and Supabase.
 * Phase 2: category associations are database-driven (categoryId/categorySlug),
 * never a fixed TypeScript union. Slugs come from `portfolio_categories`.
 */

export type ContentStatus = "draft" | "published" | "archived";
export type Accent = "gold" | "crimson" | "violet" | "electric";

export interface Department {
  id?: string;
  slug: string;
  index: string;
  name: string;
  shortName: string;
  title: string;
  strapline: string;
  description: string;
  capabilities: ServiceCapability[];
  accent: Accent;
  sortOrder?: number;
}

export interface ServiceCapability {
  id?: string;
  slug: string;
  title: string;
  summary: string;
  deliverables: string[];
  sortOrder?: number;
}

export interface PortfolioCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface MediaAsset {
  id?: string;
  src: string;
  alt: string;
  /** media_assets.status */
  status?: ContentStatus;
  kind?: "image" | "video";
  caption?: string;
  width?: number;
  height?: number;
}

export interface ProjectMediaItem {
  media: MediaAsset;
  kind: "cover" | "screenshot" | "photo" | "video";
  caption?: string;
  alt: string;
  sortOrder: number;
}

export interface Project {
  id?: string;
  slug: string;
  title: string;
  /** Database category reference (portfolio_categories.id) */
  categoryId?: string;
  categorySlug: string;
  categoryLabel: string;
  industry: string;
  summary?: string;
  description: string;
  scope: string[];
  technologies?: string[];
  cover: MediaAsset;
  media?: ProjectMediaItem[];
  externalUrl: string;
  featured?: boolean;
  status?: ContentStatus;
  sortOrder?: number;
  /** Gradient seed for CSS-composed covers (see ProjectCover). */
  hue: number;
}

export interface GalleryCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface GalleryItem {
  id: string;
  slug?: string;
  title: string;
  description: string;
  caption: string;
  altText: string;
  categoryId?: string;
  categorySlug?: string;
  categoryLabel?: string;
  mediaId?: string;
  /** "upload" (Supabase Storage) or "external" (hosted video URL) */
  sourceType: "upload" | "external";
  kind: "image" | "video";
  url: string;
  externalUrl?: string;
  mimeType?: string;
  featured: boolean;
  status: ContentStatus;
  sortOrder: number;
}

export interface TeamMember {
  id?: string;
  slug: string;
  name: string;
  displayName: string;
  roles: string[];
  credentialLine: string;
  bio: string;
  focus: string[];
  stack?: string[];
  photo: MediaAsset;
  /** DB media row backing the portrait, when replaced via the Media Library. */
  photoMediaId?: string | null;
  objectPosition: string;
  epithet: string;
  sortOrder?: number;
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
  accent: Accent;
}

export interface ProcessStep {
  index: string;
  title: string;
  detail: string;
  deliverables: string[];
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  sortOrder: number;
  isActive: boolean;
}

export interface BlogPost {
  id?: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  categorySlug?: string;
  categoryId?: string;
  publishedAt: string;
  author: string;
  coverSrc?: string;
  seoTitle?: string;
  seoDescription?: string;
  /** Plain-text-ish paragraphs; `## ` prefix = subheading, `- ` = list item. */
  body: string[];
  featured?: boolean;
  status?: ContentStatus;
}

export interface FaqItem {
  id?: string;
  question: string;
  answer: string;
  sortOrder?: number;
  isActive?: boolean;
}

export type InquiryStatus = "new" | "contacted" | "qualified" | "won" | "lost";

export interface Inquiry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  businessName: string;
  service: string;
  budgetRange: string;
  description: string;
  preferredContact: string;
  consent: boolean;
  status: InquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface SiteSettings {
  phoneDisplay: string;
  phoneTel: string;
  whatsapp: string;
  email: string;
  description: string;
  footerNote: string;
  instagram: string | null;
  facebook: string | null;
  linkedin: string | null;
  x: string | null;
  youtube: string | null;
}
