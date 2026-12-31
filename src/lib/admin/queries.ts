import "server-only";

/**
 * Admin-side reads (all statuses, including drafts/archived).
 * Always called after requireAdmin() in admin pages/actions.
 * Uses the cookie-authenticated SSR client so RLS admin policies apply.
 */
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { BlogCategory, BlogPost, Department, GalleryCategory, GalleryItem, Inquiry, PortfolioCategory, TeamMember } from "@/lib/types";

type Db = Awaited<ReturnType<typeof createServerSupabaseClient>>;

export async function adminDb(): Promise<Db> {
  return createServerSupabaseClient();
}

/* ---------- inquiries ---------- */
export async function listInquiriesAdmin(status?: string, query?: string): Promise<Inquiry[]> {
  const supabase = await adminDb();
  let q = supabase.from("inquiries").select("*").order("created_at", { ascending: false }).limit(200);
  if (status && status !== "all") q = q.eq("status", status);
  const { data, error } = await q;
  if (error) throw error;
  let rows = ((data ?? []) as Record<string, unknown> []).map(mapInquiry);
  const term = (query ?? "").trim().toLowerCase();
  if (term) rows = rows.filter((r) => `${r.fullName} ${r.email} ${r.phone} ${r.businessName} ${r.service}`.toLowerCase().includes(term));
  return rows;
}

export function mapInquiry(r: Record<string, unknown>): Inquiry {
  return {
    id: String(r.id),
    fullName: String(r.full_name ?? ""),
    email: String(r.email ?? ""),
    phone: String(r.phone ?? ""),
    businessName: String(r.business_name ?? ""),
    service: String(r.service ?? ""),
    budgetRange: String(r.budget_range ?? ""),
    description: String(r.description ?? ""),
    preferredContact: String(r.preferred_contact ?? "whatsapp"),
    consent: Boolean(r.consent),
    status: (r.status as Inquiry["status"]) ?? "new",
    adminNotes: String(r.admin_notes ?? ""),
    createdAt: String(r.created_at ?? ""),
    updatedAt: String(r.updated_at ?? ""),
  };
}

export async function getInquiryAdmin(id: string): Promise<Inquiry | null> {
  const supabase = await adminDb();
  const { data } = await supabase.from("inquiries").select("*").eq("id", id).maybeSingle();
  return data ? mapInquiry(data as Record<string, unknown>) : null;
}

/* ---------- categories ---------- */
const mapPortfolioCategory = (r: Record<string, unknown>): PortfolioCategory => ({
  id: String(r.id), name: String(r.name ?? ""), slug: String(r.slug ?? ""),
  description: String(r.description ?? ""), sortOrder: Number(r.sort_order ?? 0), isActive: Boolean(r.is_active),
});
const mapGalleryCategory = mapPortfolioCategory as (r: Record<string, unknown>) => GalleryCategory;
const mapBlogCategory = mapPortfolioCategory as (r: Record<string, unknown>) => BlogCategory;

export async function listPortfolioCategoriesAdmin(): Promise<PortfolioCategory[]> {
  const supabase = await adminDb();
  const { data, error } = await supabase.from("portfolio_categories").select("*").order("sort_order");
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapPortfolioCategory);
}
export async function listGalleryCategoriesAdmin(): Promise<GalleryCategory[]> {
  const supabase = await adminDb();
  const { data, error } = await supabase.from("gallery_categories").select("*").order("sort_order");
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapGalleryCategory);
}
export async function listBlogCategoriesAdmin(): Promise<BlogCategory[]> {
  const supabase = await adminDb();
  const { data, error } = await supabase.from("blog_categories").select("*").order("sort_order");
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map(mapBlogCategory);
}

/* ---------- projects ---------- */
export interface AdminProjectRow {
  id: string; title: string; slug: string; categoryId: string | null; categoryName: string;
  industry: string; projectUrl: string; featured: boolean; status: string; sortOrder: number;
  summary: string; description: string; technologies: string[]; coverMediaId: string | null;
  coverUrl: string | null; publishedAt: string | null; seoTitle: string; seoDescription: string;
}

export async function listProjectsAdmin(): Promise<AdminProjectRow[]> {
  const supabase = await adminDb();
  const { data, error } = await supabase
    .from("projects")
    .select("*, portfolio_categories(name), cover:media_assets!cover_media_id(public_url,bucket,storage_path)")
    .order("sort_order").order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id), title: String(r.title ?? ""), slug: String(r.slug ?? ""),
    categoryId: (r.category_id as string) ?? null,
    categoryName: String((r.portfolio_categories as { name?: unknown } | null)?.name ?? "—"),
    industry: String(r.industry ?? ""), projectUrl: String(r.project_url ?? ""),
    featured: Boolean(r.featured), status: String(r.status ?? "draft"),
    sortOrder: Number(r.sort_order ?? 0), summary: String(r.summary ?? ""),
    description: String(r.description ?? ""),
    technologies: Array.isArray(r.technologies) ? (r.technologies as string[]) : [],
    coverMediaId: (r.cover_media_id as string) ?? null,
    coverUrl: (r.cover as { bucket?: unknown; public_url?: unknown } | null)?.bucket === "media-public" ? (((r.cover as { public_url?: unknown } | null)?.public_url as string) ?? null) : null,
    publishedAt: (r.published_at as string) ?? null,
    seoTitle: String(r.seo_title ?? ""), seoDescription: String(r.seo_description ?? ""),
  }));
}

export async function getProjectAdmin(id: string): Promise<AdminProjectRow | null> {
  const all = await listProjectsAdmin();
  return all.find((p) => p.id === id) ?? null;
}

export interface AdminProjectMediaRow { id: string; mediaId: string; kind: string; caption: string; altText: string; sortOrder: number; url: string | null; mediaKind: string; }

export async function listProjectMediaAdmin(projectId: string): Promise<AdminProjectMediaRow[]> {
  const supabase = await adminDb();
  const { data, error } = await supabase
    .from("project_media")
    .select("*, media_assets(public_url,bucket,kind)")
    .eq("project_id", projectId)
    .order("sort_order");
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id), mediaId: String(r.media_id ?? ""), kind: String(r.kind ?? "photo"),
    caption: String(r.caption ?? ""), altText: String(r.alt_text ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
    url: (r.media_assets as { bucket?: unknown; public_url?: unknown } | null)?.bucket === "media-public" ? (((r.media_assets as { public_url?: unknown } | null)?.public_url as string) ?? null) : null,
    mediaKind: String((r.media_assets as { kind?: unknown } | null)?.kind ?? "image"),
  }));
}

/* ---------- media ---------- */
export interface AdminMediaRow {
  id: string; title: string; kind: string; mimeType: string; fileSize: number;
  bucket: string; storagePath: string; publicUrl: string | null; altText: string; caption: string;
  status: string; createdAt: string;
}

export async function listMediaAdmin(query = ""): Promise<AdminMediaRow[]> {
  const supabase = await adminDb();
  const { data, error } = await supabase.from("media_assets").select("*").order("created_at", { ascending: false }).limit(300);
  if (error) throw error;
  const rows = ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id), title: String(r.title ?? ""), kind: String(r.kind ?? "image"),
    mimeType: String(r.mime_type ?? ""), fileSize: Number(r.file_size ?? 0),
    bucket: String(r.bucket ?? ""), storagePath: String(r.storage_path ?? ""),
    publicUrl: r.bucket === "media-public" ? ((r.public_url as string) ?? null) : null,
    altText: String(r.alt_text ?? ""), caption: String(r.caption ?? ""),
    status: String(r.status ?? "draft"), createdAt: String(r.created_at ?? ""),
  }));
  const term = query.trim().toLowerCase();
  return term ? rows.filter((r) => `${r.title} ${r.altText} ${r.mimeType}`.toLowerCase().includes(term)) : rows;
}

/* ---------- gallery items ---------- */
export async function listGalleryItemsAdmin(): Promise<(GalleryItem & { mediaStatus?: string })[]> {
  const supabase = await adminDb();
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*, gallery_categories(name,slug), media_assets(bucket,public_url,status,mime_type)")
    .order("sort_order").order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => {
    const media = (r.media_assets as { bucket?: unknown; public_url?: unknown; status?: string; mime_type?: string } | null) ?? null;
    const gcat = (r.gallery_categories as { slug?: string; name?: string } | null) ?? null;
    const url = r.source_type === "external" ? String(r.external_url ?? "") : media?.bucket === "media-public" ? String(media?.public_url ?? "") : "";
    return {
      id: String(r.id), title: String(r.title ?? ""), description: String(r.description ?? ""),
      caption: String(r.caption ?? ""), altText: String(r.alt_text ?? ""),
      categoryId: (r.category_id as string) ?? undefined,
      categorySlug: gcat?.slug, categoryLabel: gcat?.name,
      mediaId: (r.media_id as string) ?? undefined,
      sourceType: r.source_type as "upload" | "external", kind: r.kind as "image" | "video",
      url, externalUrl: (r.external_url as string) ?? undefined, mimeType: media?.mime_type ?? undefined,
      featured: Boolean(r.featured), status: r.status as GalleryItem["status"], sortOrder: Number(r.sort_order ?? 0),
      mediaStatus: media?.status,
    };
  });
}

/* ---------- blog ---------- */
export async function listPostsAdmin(): Promise<BlogPost[]> {
  const supabase = await adminDb();
  const { data, error } = await supabase
    .from("blog_posts")
    .select("*, blog_categories(name,slug)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id), slug: String(r.slug ?? ""), title: String(r.title ?? ""),
    excerpt: String(r.excerpt ?? ""), category: String((r.blog_categories as { name?: unknown } | null)?.name ?? "Insights"),
    categorySlug: (r.blog_categories as { slug?: string } | null)?.slug, categoryId: (r.category_id as string) ?? undefined,
    publishedAt: String(r.published_at ?? "").slice(0, 10), author: String(r.author ?? ""),
    coverSrc: undefined, body: Array.isArray(r.body) ? (r.body as string[]) : [],
    featured: Boolean(r.featured), status: r.status as BlogPost["status"],
    seoTitle: String(r.seo_title ?? ""), seoDescription: String(r.seo_description ?? ""),
  }));
}

/* ---------- services / departments ---------- */
export async function listDepartmentsAdmin(): Promise<Department[]> {
  const supabase = await adminDb();
  const [{ data: deps, error: e1 }, { data: svcs, error: e2 }] = await Promise.all([
    supabase.from("service_departments").select("*").order("sort_order"),
    supabase.from("services").select("*").order("sort_order"),
  ]);
  if (e1) throw e1; if (e2) throw e2;
  const serviceRows = (svcs ?? []) as Record<string, unknown>[];
  return ((deps ?? []) as Record<string, unknown>[]).map((d) => ({
    id: String(d.id), slug: String(d.slug ?? ""), index: String(Number(d.sort_order ?? 0) + 1).padStart(2, "0"),
    name: String(d.name ?? ""), shortName: String(d.short_name ?? ""), title: String(d.title ?? ""),
    strapline: String(d.strapline ?? ""), description: String(d.description ?? ""),
    accent: (d.accent as Department["accent"]) ?? "gold", sortOrder: Number(d.sort_order ?? 0),
    capabilities: serviceRows.filter((s) => s.department_id === d.id).map((s) => ({
      id: String(s.id), slug: String(s.slug ?? ""), title: String(s.title ?? ""),
      summary: String(s.summary ?? ""), deliverables: Array.isArray(s.deliverables) ? (s.deliverables as string[]) : [],
      sortOrder: Number(s.sort_order ?? 0),
    })),
  }));
}

/* ---------- team / faqs ---------- */
export async function listTeamAdmin(): Promise<TeamMember[]> {
  const supabase = await adminDb();
  const { data, error } = await supabase.from("team_members").select("*").order("sort_order");
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id), slug: String(r.slug ?? ""), name: String(r.name ?? ""),
    displayName: String(r.display_name ?? ""), roles: Array.isArray(r.roles) ? (r.roles as string[]) : [],
    credentialLine: String(r.credential_line ?? ""), bio: String(r.bio ?? ""),
    focus: Array.isArray(r.focus) ? (r.focus as string[]) : [], stack: Array.isArray(r.stack) ? (r.stack as string[]) : undefined,
    photo: { src: `/images/team/${String(r.slug ?? "")}.jpg`, alt: String(r.name ?? "") },
    photoMediaId: (r.photo_media_id as string) ?? null,
    objectPosition: String(r.object_position ?? "50% 40%"), epithet: String(r.epithet ?? ""),
    sortOrder: Number(r.sort_order ?? 0),
  }));
}

export async function listFaqsAdmin() {
  const supabase = await adminDb();
  const { data, error } = await supabase.from("faqs").select("*").order("sort_order");
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id), question: String(r.question ?? ""), answer: String(r.answer ?? ""),
    sortOrder: Number(r.sort_order ?? 0), isActive: Boolean(r.is_active),
  }));
}

/* ---------- settings / activity / overview counters ---------- */
export async function getSettingsRowAdmin(): Promise<Record<string, unknown> | null> {
  const supabase = await adminDb();
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  return (data as Record<string, unknown>) ?? null;
}

export async function listActivityAdmin(limit = 100) {
  const supabase = await adminDb();
  const { data, error } = await supabase.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(limit);
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    id: String(r.id), email: String(r.admin_email ?? ""), action: String(r.action ?? ""),
    entityType: String(r.entity_type ?? ""), entityId: (r.entity_id as string) ?? null,
    createdAt: String(r.created_at ?? ""),
  }));
}

export async function getOverviewCountsAdmin() {
  const supabase = await adminDb();
  const count = async (table: string, filters: Record<string, unknown> = {}) => {
    let q = supabase.from(table).select("id", { count: "exact", head: true });
    for (const [k, v] of Object.entries(filters)) q = q.eq(k, v);
    const { count: c } = await q;
    return c ?? 0;
  };
  const [totalInquiries, newInquiries, publishedProjects, galleryItems, draftProjects, draftPosts, draftGallery] = await Promise.all([
    count("inquiries"),
    count("inquiries", { status: "new" }),
    count("projects", { status: "published" }),
    count("gallery_items"),
    count("projects", { status: "draft" }),
    count("blog_posts", { status: "draft" }),
    count("gallery_items", { status: "draft" }),
  ]);
  return { totalInquiries, newInquiries, publishedProjects, galleryItems, draftContent: draftProjects + draftPosts + draftGallery };
}
