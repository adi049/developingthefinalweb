/**
 * Repository layer — single seam between UI and data access (Phase 2 brief §13).
 *
 * Every public page reads through these interfaces. When Supabase env vars are
 * configured, implementations query Postgres (RLS-guarded, anon role sees
 * published/active rows only). When NOT configured:
 *   - development  → local seed data from `src/data/` (documented fallback)
 *   - production   → empty results (never silent stale local data)
 *
 * Admin mutations live in `src/lib/admin/actions.ts` (server actions) and
 * write to the same tables, so the studio and the public site share one truth.
 */
import { DEPARTMENTS as LOCAL_DEPARTMENTS, getCapability as localGetCapability, getDepartment as localGetDepartment, listAllCapabilities as localListAllCapabilities } from "@/data/services";
import { PROJECTS as LOCAL_PROJECTS, getProject as localGetProject, SEED_PROJECT_CATEGORIES } from "@/data/projects";
import { INDUSTRIES as LOCAL_INDUSTRIES } from "@/data/industries";
import { PROCESS_STEPS as LOCAL_PROCESS, FAQS as LOCAL_FAQS } from "@/data/process";
import { POSTS as LOCAL_POSTS, getPost as localGetPost } from "@/data/posts";
import { TEAM as LOCAL_TEAM } from "@/data/team";
import { DEFAULT_SETTINGS } from "@/config/site";
import { allowsLocalFallback, isSupabaseConfigured, warnSupabaseUnavailable } from "@/lib/supabase/config";
import { getPublicSupabaseClient } from "@/lib/supabase/public";
import type {
  BlogCategory,
  BlogPost,
  Department,
  FaqItem,
  GalleryCategory,
  GalleryItem,
  Industry,
  PortfolioCategory,
  ProcessStep,
  Project,
  SiteSettings,
  TeamMember,
} from "@/lib/types";

const CRESCENT = "/images/luna-crescent.jpg";

/* ------------------------------------------------------------------ */
/* Resolution helper                                                   */
/* ------------------------------------------------------------------ */

async function resolve<T>(context: string, empty: T, local: () => Promise<T>, fromDb: () => Promise<T>): Promise<T> {
  if (!isSupabaseConfigured()) {
    warnSupabaseUnavailable(context);
    return allowsLocalFallback() ? local() : empty;
  }
  try {
    return await fromDb();
  } catch (err) {
    // A configured-but-failing database must fail visibly, not silently serve stale seed data.
    console.error(`[ManagedByLuna] Repository "${context}" query failed:`, err instanceof Error ? err.message : err);
    return empty;
  }
}

function db() {
  const client = getPublicSupabaseClient();
  if (!client) throw new Error("Supabase public client unavailable");
  return client;
}

function hueFromSlug(slug: string): number {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) % 360;
  return h;
}

/* ------------------------------------------------------------------ */
/* Departments & services                                              */
/* ------------------------------------------------------------------ */

export interface DepartmentRepository {
  list(): Promise<Department[]>;
  getBySlug(slug: string): Promise<Department | undefined>;
  getCapability(
    departmentSlug: string,
    capabilitySlug: string,
  ): Promise<{ department: Department; capability: Department["capabilities"][number] } | undefined>;
  listAllCapabilities(): Promise<{ department: Department; capability: Department["capabilities"][number] }[]>;
}

interface DepartmentRow {
  id: string; slug: string; name: string; short_name: string; title: string;
  strapline: string; description: string; accent: Department["accent"]; sort_order: number;
}
interface ServiceRow {
  id: string; department_id: string; slug: string; title: string;
  summary: string; deliverables: string[] | null; sort_order: number;
}

function mapDepartments(deptRows: DepartmentRow[], serviceRows: ServiceRow[]): Department[] {
  return [...deptRows]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((d) => ({
      id: d.id,
      slug: d.slug,
      index: String(d.sort_order + 1).padStart(2, "0"),
      name: d.name,
      shortName: d.short_name,
      title: d.title,
      strapline: d.strapline,
      description: d.description,
      accent: d.accent,
      sortOrder: d.sort_order,
      capabilities: serviceRows
        .filter((s) => s.department_id === d.id)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((s) => ({
          id: s.id,
          slug: s.slug,
          title: s.title,
          summary: s.summary,
          deliverables: Array.isArray(s.deliverables) ? s.deliverables : [],
          sortOrder: s.sort_order,
        })),
    }));
}

async function fetchDepartmentsFromDb(): Promise<Department[]> {
  const client = db();
  const [{ data: deptRows, error: dErr }, { data: serviceRows, error: sErr }] = await Promise.all([
    client.from("service_departments").select("*").eq("status", "published").order("sort_order"),
    client.from("services").select("*").eq("status", "published").order("sort_order"),
  ]);
  if (dErr) throw dErr;
  if (sErr) throw sErr;
  return mapDepartments((deptRows ?? []) as DepartmentRow[], (serviceRows ?? []) as ServiceRow[]);
}

export const departments: DepartmentRepository = {
  list: () => resolve("departments", [], async () => LOCAL_DEPARTMENTS, fetchDepartmentsFromDb),
  getBySlug: async (slug) =>
    resolve<Department | undefined>("department", undefined, async () => localGetDepartment(slug), async () => {
      const all = await fetchDepartmentsFromDb();
      return all.find((d) => d.slug === slug);
    }),
  getCapability: async (dSlug, cSlug) =>
    resolve("capability", undefined, async () => localGetCapability(dSlug, cSlug), async () => {
      const all = await fetchDepartmentsFromDb();
      const department = all.find((d) => d.slug === dSlug);
      const capability = department?.capabilities.find((c) => c.slug === cSlug);
      return department && capability ? { department, capability } : undefined;
    }),
  listAllCapabilities: () =>
    resolve("capabilities", [], async () => localListAllCapabilities() as ReturnType<typeof localListAllCapabilities>, async () => {
      const all = await fetchDepartmentsFromDb();
      return all.flatMap((department) => department.capabilities.map((capability) => ({ department, capability })));
    }),
};

/* ------------------------------------------------------------------ */
/* Portfolio categories (database-driven, §5)                          */
/* ------------------------------------------------------------------ */

export interface PortfolioCategoryRepository {
  listActive(): Promise<PortfolioCategory[]>;
}

export const portfolioCategories: PortfolioCategoryRepository = {
  listActive: () =>
    resolve<PortfolioCategory[]>("portfolioCategories", [], async () =>
      SEED_PROJECT_CATEGORIES.map((c, i) => ({ id: c.slug, name: c.label, slug: c.slug, description: "", sortOrder: i, isActive: true })),
      async () => {
        const { data, error } = await db()
          .from("portfolio_categories")
          .select("id,name,slug,description,sort_order,is_active")
          .eq("is_active", true)
          .order("sort_order");
        if (error) throw error;
        return (data ?? []).map((r) => ({
          id: r.id as string, name: r.name as string, slug: r.slug as string,
          description: (r.description as string) ?? "", sortOrder: r.sort_order as number, isActive: true,
        }));
      }),
};

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export interface ProjectRepository {
  list(categorySlug?: string | "all", query?: string): Promise<Project[]>;
  getBySlug(slug: string): Promise<Project | undefined>;
  featured(): Promise<Project[]>;
}

interface ProjectRow {
  id: string; title: string; slug: string; category_id: string | null;
  summary: string | null; description: string; industry: string;
  project_url: string; cover_media_id: string | null; featured: boolean;
  status: string; sort_order: number; technologies: string[] | null;
}
interface MediaRow {
  id: string; bucket: string; storage_path: string; public_url: string | null;
  kind: string; alt_text: string | null; caption: string | null; status: string;
}
interface ProjectMediaRow {
  id: string; project_id: string; media_id: string; kind: string;
  caption: string | null; alt_text: string | null; sort_order: number;
}

function mediaUrl(m: MediaRow | undefined | null): string {
  if (!m) return CRESCENT;
  if (m.bucket === "media-public" && m.public_url) return m.public_url;
  return CRESCENT; // unpublished/private media never leaks a URL publicly
}

async function fetchProjectsFromDb(categorySlug?: string, query?: string): Promise<Project[]> {
  const client = db();
  let categoryId: string | null = null;
  if (categorySlug && categorySlug !== "all") {
    const { data: cat } = await client.from("portfolio_categories").select("id").eq("slug", categorySlug).maybeSingle();
    categoryId = (cat?.id as string) ?? "none";
  }
  let q = client
    .from("projects")
    .select("*, portfolio_categories(name,slug)")
    .eq("status", "published")
    .order("sort_order")
    .order("published_at", { ascending: false });
  if (categoryId) q = q.eq("category_id", categoryId);
  const { data, error } = await q;
  if (error) throw error;
  const rows = (data ?? []) as (ProjectRow & { portfolio_categories: { name: string; slug: string } | null })[];

  const coverIds = rows.map((r) => r.cover_media_id).filter(Boolean) as string[];
  let mediaById = new Map<string, MediaRow>();
  if (coverIds.length) {
    const { data: media } = await client.from("media_assets").select("*").in("id", coverIds);
    mediaById = new Map(((media ?? []) as MediaRow[]).map((m) => [m.id, m]));
  }

  const term = (query ?? "").trim().toLowerCase();
  return rows.map((r) => {
    const cover = mediaById.get(r.cover_media_id ?? "");
    const project: Project = {
      id: r.id,
      slug: r.slug,
      title: r.title,
      categoryId: r.category_id ?? undefined,
      categorySlug: r.portfolio_categories?.slug ?? "",
      categoryLabel: r.portfolio_categories?.name ?? "Portfolio",
      industry: r.industry,
      summary: r.summary ?? undefined,
      description: r.description,
      scope: Array.isArray(r.technologies) ? r.technologies : [],
      cover: { src: mediaUrl(cover), alt: cover?.alt_text ?? `${r.title} cover artwork` },
      externalUrl: r.project_url,
      featured: r.featured,
      status: "published",
      sortOrder: r.sort_order,
      hue: hueFromSlug(r.slug),
    };
    if (term && !`${project.title} ${project.description} ${project.industry}`.toLowerCase().includes(term)) return null;
    return project;
  }).filter((p): p is Project => p !== null);
}

async function fetchProjectDetailFromDb(slug: string): Promise<Project | undefined> {
  const list = await fetchProjectsFromDb();
  const project = list.find((p) => p.slug === slug);
  if (!project?.id) return project;
  const client = db();
  const { data: links } = await client
    .from("project_media")
    .select("*")
    .eq("project_id", project.id)
    .order("sort_order");
  const rows = (links ?? []) as ProjectMediaRow[];
  if (!rows.length) return project;
  const { data: media } = await client.from("media_assets").select("*").in("id", rows.map((r) => r.media_id));
  const byId = new Map(((media ?? []) as MediaRow[]).map((m) => [m.id, m]));
  project.media = rows
    .map((r) => {
      const m = byId.get(r.media_id);
      if (!m || m.status !== "published") return null;
      return {
        media: { id: m.id, src: mediaUrl(m), alt: r.alt_text ?? m.alt_text ?? project.title, kind: (m.kind === "video" ? "video" : "image") as "image" | "video", caption: r.caption ?? m.caption ?? undefined },
        kind: r.kind as "cover" | "screenshot" | "photo" | "video",
        caption: r.caption ?? undefined,
        alt: r.alt_text ?? m.alt_text ?? project.title,
        sortOrder: r.sort_order,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);
  return project;
}

export const projects: ProjectRepository = {
  list: (categorySlug = "all", query = "") =>
    resolve("projects", [], async () => {
      const q = query.trim().toLowerCase();
      return LOCAL_PROJECTS.filter((p) => {
        const inCategory = categorySlug === "all" || p.categorySlug === categorySlug;
        const inQuery = !q || p.title.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.industry.toLowerCase().includes(q);
        return inCategory && inQuery;
      });
    }, () => fetchProjectsFromDb(categorySlug, query)),
  getBySlug: (slug) =>
    resolve<Project | undefined>("project", undefined, async () => localGetProject(slug), () => fetchProjectDetailFromDb(slug)),
  featured: () =>
    resolve("featuredProjects", [], async () => LOCAL_PROJECTS.filter((p) => p.featured), async () =>
      (await fetchProjectsFromDb()).filter((p) => p.featured)),
};

/* ------------------------------------------------------------------ */
/* Gallery (§7)                                                        */
/* ------------------------------------------------------------------ */

export interface GalleryRepository {
  categories(): Promise<GalleryCategory[]>;
  items(categorySlug?: string | "all"): Promise<GalleryItem[]>;
}

export const gallery: GalleryRepository = {
  categories: () =>
    resolve<GalleryCategory[]>("galleryCategories", [], async () => [], async () => {
      const { data, error } = await db()
        .from("gallery_categories")
        .select("id,name,slug,description,sort_order,is_active")
        .eq("is_active", true)
        .order("sort_order");
      if (error) throw error;
      return (data ?? []).map((r) => ({
        id: r.id as string, name: r.name as string, slug: r.slug as string,
        description: (r.description as string) ?? "", sortOrder: r.sort_order as number, isActive: true,
      }));
    }),
  items: (categorySlug = "all") =>
    resolve<GalleryItem[]>("galleryItems", [], async () => [], async () => {
      const client = db();
      let categoryId: string | null = null;
      if (categorySlug !== "all") {
        const { data: cat } = await client.from("gallery_categories").select("id").eq("slug", categorySlug).maybeSingle();
        categoryId = (cat?.id as string) ?? "none";
      }
      let q = client
        .from("gallery_items")
        .select("*, gallery_categories(name,slug), media_assets(bucket,public_url,kind,mime_type,status)")
        .eq("status", "published")
        .order("sort_order");
      if (categoryId) q = q.eq("category_id", categoryId);
      const { data, error } = await q;
      if (error) throw error;
      return ((data ?? []) as Record<string, unknown>[]).map((r) => {
        const media = (r.media_assets ?? null) as { bucket: string; public_url: string | null; kind: string; mime_type: string | null; status: string } | null;
        const cat = (r.gallery_categories ?? null) as { name: string; slug: string } | null;
        const uploaded = media && media.bucket === "media-public" && media.public_url ? media.public_url : "";
        const url = r.source_type === "external" ? String(r.external_url ?? "") : uploaded;
        return {
          id: r.id as string,
          title: r.title as string,
          description: (r.description as string) ?? "",
          caption: (r.caption as string) ?? "",
          altText: (r.alt_text as string) ?? "",
          categoryId: (r.category_id as string) ?? undefined,
          categorySlug: cat?.slug,
          categoryLabel: cat?.name,
          mediaId: (r.media_id as string) ?? undefined,
          sourceType: r.source_type as "upload" | "external",
          kind: r.kind as "image" | "video",
          url,
          externalUrl: (r.external_url as string) ?? undefined,
          mimeType: media?.mime_type ?? undefined,
          featured: Boolean(r.featured),
          status: "published" as const,
          sortOrder: r.sort_order as number,
        } satisfies GalleryItem;
      }).filter((i) => i.url.length > 0);
    }),
};

/* ------------------------------------------------------------------ */
/* Blog                                                                */
/* ------------------------------------------------------------------ */

export interface PostRepository {
  list(categorySlug?: string, query?: string): Promise<BlogPost[]>;
  getBySlug(slug: string): Promise<BlogPost | undefined>;
  related(post: BlogPost, limit?: number): Promise<BlogPost[]>;
  featured(): Promise<BlogPost | undefined>;
  categories(): Promise<BlogCategory[]>;
}

interface PostRow {
  id: string; title: string; slug: string; excerpt: string; body: string[] | null;
  author: string; category_id: string | null; cover_media_id: string | null;
  featured: boolean; status: string; published_at: string | null;
}
interface BlogCategoryRow { id: string; name: string; slug: string; description: string | null; sort_order: number; }

function mapPosts(rows: (PostRow & { blog_categories: { name: string; slug: string } | null })[], covers: Map<string, MediaRow>): BlogPost[] {
  return rows.map((r) => ({
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt,
    category: r.blog_categories?.name ?? "Insights",
    categorySlug: r.blog_categories?.slug,
    categoryId: r.category_id ?? undefined,
    publishedAt: (r.published_at ?? "").slice(0, 10),
    author: r.author,
    coverSrc: r.cover_media_id ? mediaUrl(covers.get(r.cover_media_id)) : undefined,
    body: Array.isArray(r.body) ? r.body : [],
    featured: r.featured,
    status: "published" as const,
  }));
}

async function fetchPostsFromDb(categorySlug?: string, query?: string): Promise<BlogPost[]> {
  const client = db();
  const cats = await postsCategoriesFromDb();
  const catId = categorySlug ? cats.find((c) => c.slug === categorySlug)?.id : undefined;
  let q = client
    .from("blog_posts")
    .select("*, blog_categories(name,slug)")
    .eq("status", "published")
    .order("published_at", { ascending: false });
  if (catId) q = q.eq("category_id", catId);
  const { data, error } = await q;
  if (error) throw error;
  const rows = (data ?? []) as (PostRow & { blog_categories: { name: string; slug: string } | null })[];
  const coverIds = rows.map((r) => r.cover_media_id).filter(Boolean) as string[];
  let covers = new Map<string, MediaRow>();
  if (coverIds.length) {
    const { data: media } = await client.from("media_assets").select("*").in("id", coverIds);
    covers = new Map(((media ?? []) as MediaRow[]).map((m) => [m.id, m]));
  }
  const posts = mapPosts(rows, covers);
  const term = (query ?? "").trim().toLowerCase();
  return term ? posts.filter((p) => `${p.title} ${p.excerpt}`.toLowerCase().includes(term)) : posts;
}

async function postsCategoriesFromDb(): Promise<BlogCategory[]> {
  const { data, error } = await db()
    .from("blog_categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order");
  if (error) throw error;
  return ((data ?? []) as BlogCategoryRow[]).map((r) => ({
    id: r.id, name: r.name, slug: r.slug, description: r.description ?? "", sortOrder: r.sort_order, isActive: true,
  }));
}

export const posts: PostRepository = {
  list: (categorySlug, query = "") =>
    resolve("posts", [], async () => {
      const q = query.trim().toLowerCase();
      return LOCAL_POSTS.filter((p) => {
        const inCategory = !categorySlug || categorySlug === "all" || p.category.toLowerCase().replace(/\s+/g, "-") === categorySlug;
        const inQuery = !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q);
        return inCategory && inQuery;
      });
    }, () => fetchPostsFromDb(categorySlug, query)),
  getBySlug: (slug) =>
    resolve<BlogPost | undefined>("post", undefined, async () => localGetPost(slug), async () => {
      const all = await fetchPostsFromDb();
      return all.find((p) => p.slug === slug);
    }),
  related: async (post, limit = 3) => {
    const all = await posts.list();
    const same = all.filter((p) => p.slug !== post.slug && p.category === post.category);
    const rest = all.filter((p) => p.slug !== post.slug && p.category !== post.category);
    return [...same, ...rest].slice(0, limit);
  },
  featured: async () => {
    const all = await posts.list();
    return all.find((p) => p.featured) ?? all[0];
  },
  categories: () =>
    resolve<BlogCategory[]>("blogCategories", [], async () =>
      Array.from(new Set(LOCAL_POSTS.map((p) => p.category))).map((name, i) => ({
        id: name, name, slug: name.toLowerCase().replace(/\s+/g, "-"), description: "", sortOrder: i, isActive: true,
      })), postsCategoriesFromDb),
};

/* ------------------------------------------------------------------ */
/* FAQs, team, industries, process (static-content repositories)       */
/* ------------------------------------------------------------------ */

export interface StaticContentRepository {
  processSteps(): Promise<ProcessStep[]>;
  faqs(): Promise<FaqItem[]>;
  team(): Promise<TeamMember[]>;
}

export const staticContent: StaticContentRepository = {
  processSteps: () =>
    resolve<ProcessStep[]>("processSteps", [], async () => [...LOCAL_PROCESS], async () => {
      const { data, error } = await db().from("process_steps").select("*").eq("is_active", true).order("sort_order");
      if (error) throw error;
      return ((data ?? []) as { id: string; title: string; detail: string; deliverables: string[]; sort_order: number }[])
        .map((r) => ({
          index: String(r.sort_order + 1).padStart(2, "0"),
          title: r.title, detail: r.detail,
          deliverables: Array.isArray(r.deliverables) ? r.deliverables : [],
        }));
    }),
  faqs: () =>
    resolve<FaqItem[]>("faqs", [], async () => [...LOCAL_FAQS], async () => {
      // FAQs are CMS-managed: production without Supabase config renders empty (never silent stale data).
      const { data, error } = await db().from("faqs").select("*").eq("is_active", true).order("sort_order");
      if (error) throw error;
      return ((data ?? []) as { id: string; question: string; answer: string; sort_order: number }[]).map((r) => ({
        id: r.id, question: r.question, answer: r.answer, sortOrder: r.sort_order, isActive: true,
      }));
    }),
  team: () =>
    resolve<TeamMember[]>("team", [], async () => LOCAL_TEAM, async () => {
      const client = db();
      const { data, error } = await client.from("team_members").select("*").eq("status", "published").order("sort_order");
      if (error) throw error;
      const rows = (data ?? []) as Record<string, unknown>[];
      const photoIds = rows.map((r) => r.photo_media_id).filter(Boolean) as string[];
      let photos = new Map<string, MediaRow>();
      if (photoIds.length) {
        const { data: media } = await client.from("media_assets").select("*").in("id", photoIds);
        photos = new Map(((media ?? []) as MediaRow[]).map((m) => [m.id, m]));
      }
      return rows.map((r) => {
        const photo = photos.get(String(r.photo_media_id ?? ""));
        const slug = r.slug as string;
        return {
          id: r.id as string,
          slug,
          name: r.name as string,
          displayName: r.display_name as string,
          roles: (r.roles as string[]) ?? [],
          credentialLine: r.credential_line as string,
          bio: r.bio as string,
          focus: (r.focus as string[]) ?? [],
          stack: (r.stack as string[]) ?? undefined,
          photo: { src: photo ? mediaUrl(photo) : `/images/team/${slug}.jpg`, alt: photo?.alt_text ?? `${r.name as string} — Managed By Luna` },
          objectPosition: (r.object_position as string) ?? "50% 40%",
          epithet: r.epithet as string,
          sortOrder: r.sort_order as number,
        } satisfies TeamMember;
      });
    }),
};

/** Industries & process steps are studio-static content in Phase 2 (no admin
 *  section in the brief's dashboard nav); they remain local typed data
 *  exposed through this repository so pages never import `src/data` directly. */
export interface IndustryRepository {
  list(): Promise<Industry[]>;
  getBySlug(slug: string): Promise<Industry | undefined>;
}

async function fetchIndustriesFromDb(): Promise<Industry[]> {
  const { data, error } = await db().from("industries").select("*").eq("is_active", true).order("sort_order");
  if (error) throw error;
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    slug: r.slug as string,
    title: r.title as string,
    shortTitle: (r.short_title as string) ?? "",
    summary: (r.summary as string) ?? "",
    challenges: Array.isArray(r.challenges) ? (r.challenges as string[]) : [],
    solutions: Array.isArray(r.solutions) ? (r.solutions as Industry["solutions"]) : [],
    recommendedServices: Array.isArray(r.recommended_services) ? (r.recommended_services as Industry["recommendedServices"]) : [],
    workflow: Array.isArray(r.workflow) ? (r.workflow as string[]) : [],
    accent: (r.accent as Industry["accent"]) ?? "gold",
  }));
}

export const industries: IndustryRepository = {
  list: () => resolve<Industry[]>("industries", [], async () => [...LOCAL_INDUSTRIES], fetchIndustriesFromDb),
  getBySlug: async (slug) => {
    const all = await industries.list();
    return all.find((i) => i.slug === slug);
  },
};

/* ------------------------------------------------------------------ */
/* Site settings (merged over verified config defaults)                */
/* ------------------------------------------------------------------ */

/** Re-exported for backwards compatibility; canonical definition lives in `@/config/site`. */
export { DEFAULT_SETTINGS };

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!isSupabaseConfigured()) {
    warnSupabaseUnavailable("siteSettings");
    return DEFAULT_SETTINGS;
  }
  try {
    const { data } = await db().from("site_settings").select("*").eq("id", 1).maybeSingle();
    if (!data) return DEFAULT_SETTINGS;
    const r = data as Record<string, unknown>;
    const str = (v: unknown, fallback: string) => (typeof v === "string" && v.length ? v : fallback);
    const opt = (v: unknown) => (typeof v === "string" && v.length ? v : null);
    return {
      phoneDisplay: str(r.phone_display, DEFAULT_SETTINGS.phoneDisplay),
      phoneTel: str(r.phone_tel, DEFAULT_SETTINGS.phoneTel),
      whatsapp: str(r.whatsapp, DEFAULT_SETTINGS.whatsapp),
      email: str(r.email, DEFAULT_SETTINGS.email),
      description: str(r.description, DEFAULT_SETTINGS.description),
      footerNote: str(r.footer_note, DEFAULT_SETTINGS.footerNote),
      instagram: opt(r.instagram),
      facebook: opt(r.facebook),
      linkedin: opt(r.linkedin),
      x: opt(r.x),
      youtube: opt(r.youtube),
    };
  } catch (err) {
    console.error("[ManagedByLuna] site_settings query failed:", err instanceof Error ? err.message : err);
    return DEFAULT_SETTINGS;
  }
}

