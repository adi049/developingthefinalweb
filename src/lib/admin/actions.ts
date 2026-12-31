"use server";

/**
 * Admin server actions — every action independently calls requireAdmin()
 * before touching the database (brief §10). All mutations are zod-validated,
 * activity-logged, and revalidate the affected public routes (§14).
 */
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getAdminProfile, logActivity, requireAdmin, type AdminProfile } from "@/lib/admin/auth";
import { contentStatusSchema, projectUrlSchema, slugify, slugSchema } from "@/lib/admin/validation";
import { MEDIA_LIMITS } from "@/lib/admin/media-limits";

export type ActionResult = { ok: true } | { ok: false; error: string };

const ok: ActionResult = { ok: true };
const fail = (error: string): ActionResult => ({ ok: false, error });

async function db() {
  return createServerSupabaseClient();
}

function revalidatePublic(...paths: string[]) {
  for (const p of paths) revalidatePath(p);
}

/* ================= AUTH ================= */

export async function loginAction(formData: FormData): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return fail("Supabase is not configured yet. See docs/SUPABASE_SETUP.md.");
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) return fail("Enter your email and password.");
  const supabase = await db();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return fail("Invalid email or password.");
  const admin = await getAdminProfile();
  if (!admin) {
    await supabase.auth.signOut();
    return fail("This account is not an authorized administrator. If you are the studio owner, add an admin_profiles row (see docs/SUPABASE_SETUP.md).");
  }
  await logActivity(admin, "login", "auth");
  return ok;
}

export async function logoutAction(): Promise<ActionResult> {
  if (!isSupabaseConfigured()) return ok;
  const admin = await getAdminProfile();
  const supabase = await db();
  if (admin) await logActivity(admin, "logout", "auth");
  await supabase.auth.signOut();
  revalidatePath("/admin", "layout");
  redirect("/admin/login");
}

/* ================= INQUIRIES ================= */

const inquiryStatusSchema = z.enum(["new", "contacted", "qualified", "won", "lost"]);

export async function updateInquiryStatus(id: string, status: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = inquiryStatusSchema.safeParse(status);
  if (!parsed.success) return fail("Invalid status.");
  const supabase = await db();
  const { error } = await supabase.from("inquiries").update({ status: parsed.data }).eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "update_status", "inquiry", id, { status: parsed.data });
  revalidatePath("/admin/inquiries");
  return ok;
}

export async function updateInquiryNotes(id: string, notes: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await db();
  const { error } = await supabase.from("inquiries").update({ admin_notes: notes.slice(0, 5000) }).eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "update_notes", "inquiry", id);
  revalidatePath("/admin/inquiries");
  return ok;
}

export async function deleteInquiry(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await db();
  const { error } = await supabase.from("inquiries").delete().eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "delete", "inquiry", id);
  revalidatePath("/admin/inquiries");
  return ok;
}

/* ================= CATEGORIES (generic) ================= */

type CategoryTable = "portfolio_categories" | "gallery_categories" | "blog_categories";
const CATEGORY_LABEL: Record<CategoryTable, string> = {
  portfolio_categories: "portfolio_category",
  gallery_categories: "gallery_category",
  blog_categories: "blog_category",
};

const categoryInput = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  slug: z.string().trim().max(80).optional(),
  description: z.string().trim().max(500).optional().default(""),
  isActive: z.boolean().optional().default(true),
});

async function upsertCategory(table: CategoryTable, id: string | null, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = categoryInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  const slug = parsed.data.slug && slugSchema.safeParse(parsed.data.slug).success ? parsed.data.slug : slugify(parsed.data.name);
  const supabase = await db();
  const payload = { name: parsed.data.name, slug, description: parsed.data.description, is_active: parsed.data.isActive };
  const { data, error } = id
    ? await supabase.from(table).update(payload).eq("id", id).select("id").single()
    : await supabase.from(table).insert(payload).select("id").single();
  if (error) return fail(error.message.includes("duplicate") ? "A category with that slug already exists." : error.message);
  await logActivity(admin, id ? "edit" : "create", CATEGORY_LABEL[table], data?.id as string, { slug });
  if (table === "portfolio_categories") revalidatePublic("/work", "/sitemap.xml");
  if (table === "gallery_categories") revalidatePublic("/gallery", "/sitemap.xml");
  if (table === "blog_categories") revalidatePublic("/insights", "/sitemap.xml");
  revalidatePath("/admin/categories");
  revalidatePath("/admin/gallery");
  revalidatePath("/admin/blog");
  return ok;
}

export async function savePortfolioCategory(id: string | null, input: unknown): Promise<ActionResult> { return upsertCategory("portfolio_categories", id, input); }
export async function saveGalleryCategory(id: string | null, input: unknown): Promise<ActionResult> { return upsertCategory("gallery_categories", id, input); }
export async function saveBlogCategory(id: string | null, input: unknown): Promise<ActionResult> { return upsertCategory("blog_categories", id, input); }

async function deleteCategory(table: CategoryTable, id: string, blockerTable: string, blockerLabel: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await db();
  const { count } = await supabase.from(blockerTable).select("id", { count: "exact", head: true }).eq("category_id", id).eq("status", "published");
  if ((count ?? 0) > 0) {
    return fail(`This category contains ${count} published ${blockerLabel}. Reassign or archive them first.`);
  }
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "delete", CATEGORY_LABEL[table], id);
  revalidatePublic("/work", "/gallery", "/insights", "/sitemap.xml");
  revalidatePath("/admin/categories"); revalidatePath("/admin/gallery"); revalidatePath("/admin/blog");
  return ok;
}

export async function deletePortfolioCategory(id: string): Promise<ActionResult> { return deleteCategory("portfolio_categories", id, "projects", "projects"); }
export async function deleteGalleryCategory(id: string): Promise<ActionResult> { return deleteCategory("gallery_categories", id, "gallery_items", "gallery items"); }
export async function deleteBlogCategory(id: string): Promise<ActionResult> { return deleteCategory("blog_categories", id, "blog_posts", "posts"); }

/* ================= REORDER ================= */

export async function reorderRows(table: string, ids: string[], entityType: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const allowed = ["portfolio_categories", "gallery_categories", "blog_categories", "projects", "gallery_items", "faqs", "team_members", "services"];
  if (!allowed.includes(table)) return fail("Invalid table.");
  const supabase = await db();
  for (let i = 0; i < ids.length; i++) {
    const { error } = await supabase.from(table).update({ sort_order: i }).eq("id", ids[i]);
    if (error) return fail(error.message);
  }
  await logActivity(admin, "reorder", entityType);
  revalidatePublic("/work", "/gallery", "/insights", "/sitemap.xml");
  return ok;
}

/* ================= PROJECTS ================= */

const projectInput = z.object({
  title: z.string().trim().min(2, "Title is required").max(160),
  slug: z.string().trim().max(90).optional(),
  categoryId: z.string().uuid("Choose a category"),
  summary: z.string().trim().max(400).optional().default(""),
  description: z.string().trim().min(10, "Description is required").max(8000),
  industry: z.string().trim().max(120).optional().default(""),
  projectUrl: projectUrlSchema,
  coverMediaId: z.string().uuid().nullable().optional(),
  technologies: z.array(z.string().trim().min(1).max(120)).max(30).optional().default([]),
  featured: z.boolean().optional().default(false),
  status: contentStatusSchema.optional().default("draft"),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
  seoTitle: z.string().trim().max(200).optional().default(""),
  seoDescription: z.string().trim().max(400).optional().default(""),
});

export async function saveProject(id: string | null, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = projectInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  const v = parsed.data;
  const slug = v.slug && slugSchema.safeParse(v.slug).success ? v.slug : slugify(v.title);
  const supabase = await db();
  const payload: Record<string, unknown> = {
    title: v.title, slug, category_id: v.categoryId, summary: v.summary || null,
    description: v.description, industry: v.industry, project_url: v.projectUrl,
    cover_media_id: v.coverMediaId ?? null, technologies: v.technologies,
    featured: v.featured, status: v.status, sort_order: v.sortOrder,
    seo_title: v.seoTitle || null, seo_description: v.seoDescription || null,
    published_at: v.status === "published" ? new Date().toISOString() : null,
  };
  const { data, error } = id
    ? await supabase.from("projects").update(payload).eq("id", id).select("id,slug").single()
    : await supabase.from("projects").insert(payload).select("id,slug").single();
  if (error) return fail(error.message.includes("duplicate") ? "A project with that slug already exists." : error.message);
  await logActivity(admin, id ? "edit" : "create", "project", data?.id as string, { slug, status: v.status });
  revalidatePublic("/", "/work", `/work/${slug}`, "/sitemap.xml");
  revalidatePath("/admin/projects");
  return ok;
}

export async function setProjectStatus(id: string, status: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = contentStatusSchema.safeParse(status);
  if (!parsed.success) return fail("Invalid status.");
  const supabase = await db();
  const patch: Record<string, unknown> = { status: parsed.data };
  if (parsed.data === "published") patch.published_at = new Date().toISOString();
  const { data, error } = await supabase.from("projects").update(patch).eq("id", id).select("slug").single();
  if (error) return fail(error.message);
  await logActivity(admin, parsed.data === "published" ? "publish" : "unpublish", "project", id);
  revalidatePublic("/", "/work", `/work/${data?.slug ?? ""}`, "/sitemap.xml");
  revalidatePath("/admin/projects");
  return ok;
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await db();
  const { data } = await supabase.from("projects").select("slug").eq("id", id).maybeSingle();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "delete", "project", id);
  revalidatePublic("/", "/work", `/work/${data?.slug ?? ""}`, "/sitemap.xml");
  revalidatePath("/admin/projects");
  return ok;
}

const projectMediaInput = z.object({
  mediaId: z.string().uuid(),
  kind: z.enum(["cover", "screenshot", "photo", "video"]),
  caption: z.string().trim().max(300).optional().default(""),
  altText: z.string().trim().max(300).optional().default(""),
  sortOrder: z.number().int().min(0).max(999).optional().default(0),
});

export async function attachProjectMedia(projectId: string, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = projectMediaInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  const supabase = await db();
  const { error } = await supabase.from("project_media").insert({
    project_id: projectId, media_id: parsed.data.mediaId, kind: parsed.data.kind,
    caption: parsed.data.caption || null, alt_text: parsed.data.altText || null, sort_order: parsed.data.sortOrder,
  });
  if (error) return fail(error.message);
  if (parsed.data.kind === "cover") {
    await supabase.from("projects").update({ cover_media_id: parsed.data.mediaId }).eq("id", projectId);
  }
  await logActivity(admin, "attach_media", "project", projectId, { mediaId: parsed.data.mediaId });
  revalidatePath("/admin/projects");
  return ok;
}

export async function removeProjectMedia(linkId: string, projectId: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await db();
  const { error } = await supabase.from("project_media").delete().eq("id", linkId);
  if (error) return fail(error.message);
  await logActivity(admin, "detach_media", "project", projectId, { linkId });
  revalidatePath("/admin/projects");
  return ok;
}

/* ================= MEDIA ================= */



const registerMediaInput = z.object({
  title: z.string().trim().min(1).max(200),
  bucket: z.literal("media-private"),
  storagePath: z.string().trim().min(1).max(400),
  kind: z.enum(["image", "video"]),
  mimeType: z.string().trim().max(80),
  fileSize: z.number().int().min(0),
  altText: z.string().trim().max(300).optional().default(""),
  caption: z.string().trim().max(500).optional().default(""),
  width: z.number().int().nullable().optional(),
  height: z.number().int().nullable().optional(),
});

export async function registerMedia(input: unknown): Promise<ActionResult & { id?: string }> {
  const admin = await requireAdmin();
  const parsed = registerMediaInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid media data");
  const v = parsed.data;
  const allowed = v.kind === "image" ? MEDIA_LIMITS.allowedImage : MEDIA_LIMITS.allowedVideo;
  if (!allowed.includes(v.mimeType)) return fail(`Unsupported ${v.kind} type: ${v.mimeType}`);
  const limit = v.kind === "image" ? MEDIA_LIMITS.imageMaxBytes : MEDIA_LIMITS.videoMaxBytes;
  if (v.fileSize > limit) return fail(`File exceeds the ${v.kind} limit of ${Math.round(limit / 1024 / 1024)} MB.`);
  const supabase = await db();
  const { data, error } = await supabase.from("media_assets").insert({
    title: v.title, bucket: v.bucket, storage_path: v.storagePath, public_url: null,
    kind: v.kind, mime_type: v.mimeType, file_size: v.fileSize,
    width: v.width ?? null, height: v.height ?? null,
    alt_text: v.altText, caption: v.caption, status: "draft",
  }).select("id").single();
  if (error) return fail(error.message);
  await logActivity(admin, "upload", "media", data?.id as string, { mimeType: v.mimeType });
  revalidatePath("/admin/media");
  return { ok: true, id: data?.id as string };
}

export async function updateMediaMeta(id: string, input: { title?: string; altText?: string; caption?: string }): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await db();
  const patch: Record<string, unknown> = {};
  if (input.title !== undefined) patch.title = input.title.slice(0, 200);
  if (input.altText !== undefined) patch.alt_text = input.altText.slice(0, 300);
  if (input.caption !== undefined) patch.caption = input.caption.slice(0, 500);
  const { error } = await supabase.from("media_assets").update(patch).eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "edit", "media", id);
  revalidatePath("/admin/media");
  return ok;
}

/** Moves a storage object between private (draft) and public (published) buckets. */
async function moveMediaObject(admin: AdminProfile, mediaId: string, toPublic: boolean): Promise<ActionResult> {
  const supabase = await db();
  const { data: row, error } = await supabase.from("media_assets").select("*").eq("id", mediaId).single();
  if (error || !row) return fail("Media not found.");
  const fromBucket = String(row.bucket);
  const toBucket = toPublic ? "media-public" : "media-private";
  const path = String(row.storage_path);
  if (fromBucket !== toBucket) {
    const { data: blob, error: dlErr } = await supabase.storage.from(fromBucket).download(path);
    if (dlErr || !blob) return fail("Could not read the stored file.");
    const { error: upErr } = await supabase.storage.from(toBucket).upload(path, blob, { contentType: String(row.mime_type ?? "application/octet-stream"), upsert: true });
    if (upErr) return fail(`Failed to move file: ${upErr.message}`);
    await supabase.storage.from(fromBucket).remove([path]);
  }
  const publicUrl = toPublic
    ? supabase.storage.from(toBucket).getPublicUrl(path).data.publicUrl
    : null;
  const { error: updErr } = await supabase.from("media_assets").update({
    bucket: toBucket, public_url: publicUrl, status: toPublic ? "published" : "draft",
  }).eq("id", mediaId);
  if (updErr) return fail(updErr.message);
  await logActivity(admin, toPublic ? "publish" : "unpublish", "media", mediaId);
  return ok;
}

export async function setMediaPublished(id: string, published: boolean): Promise<ActionResult> {
  const admin = await requireAdmin();
  const result = await moveMediaObject(admin, id, published);
  if (!result.ok) return result;
  revalidatePublic("/gallery", "/work");
  revalidatePath("/admin/media");
  revalidatePath("/admin/gallery");
  revalidatePath("/admin/projects");
  return ok;
}

export async function deleteMedia(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await db();
  const { data: row } = await supabase.from("media_assets").select("*").eq("id", id).maybeSingle();
  if (!row) return fail("Media not found.");
  // FK-safe: project_media/gallery_items restrict deletion while referenced.
  const { error } = await supabase.from("media_assets").delete().eq("id", id);
  if (error) return fail(error.message.includes("foreign key") || error.message.includes("violates") ? "This media is attached to projects or gallery items. Remove those attachments first." : error.message);
  await supabase.storage.from(String(row.bucket)).remove([String(row.storage_path)]);
  await logActivity(admin, "delete", "media", id);
  revalidatePublic("/gallery", "/work");
  revalidatePath("/admin/media");
  return ok;
}

/* ================= GALLERY ITEMS ================= */

const galleryItemInput = z.object({
  title: z.string().trim().min(2, "Title is required").max(200),
  description: z.string().trim().max(2000).optional().default(""),
  caption: z.string().trim().max(500).optional().default(""),
  altText: z.string().trim().max(300).optional().default(""),
  categoryId: z.string().uuid().nullable().optional(),
  sourceType: z.enum(["upload", "external"]),
  kind: z.enum(["image", "video"]),
  mediaId: z.string().uuid().nullable().optional(),
  externalUrl: z.string().trim().max(1000).optional(),
  featured: z.boolean().optional().default(false),
  status: contentStatusSchema.optional().default("draft"),
  sortOrder: z.number().int().min(0).max(9999).optional().default(0),
});

export async function saveGalleryItem(id: string | null, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = galleryItemInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  const v = parsed.data;
  if (v.sourceType === "external") {
    const urlCheck = projectUrlSchema.safeParse(v.externalUrl ?? "");
    if (!urlCheck.success) return fail("Enter a valid http(s) URL for the external media.");
  } else if (!v.mediaId) {
    return fail("Upload media first, then attach it here.");
  }
  const supabase = await db();
  const payload = {
    title: v.title, slug: slugify(v.title), description: v.description, caption: v.caption,
    alt_text: v.altText, category_id: v.categoryId ?? null, source_type: v.sourceType,
    kind: v.kind, media_id: v.sourceType === "upload" ? v.mediaId : null,
    external_url: v.sourceType === "external" ? v.externalUrl : null,
    featured: v.featured, status: v.status, sort_order: v.sortOrder,
  };
  const { data, error } = id
    ? await supabase.from("gallery_items").update(payload).eq("id", id).select("id").single()
    : await supabase.from("gallery_items").insert(payload).select("id").single();
  if (error) return fail(error.message);
  await logActivity(admin, id ? "edit" : "create", "gallery_item", data?.id as string, { status: v.status });
  revalidatePublic("/gallery", "/sitemap.xml");
  revalidatePath("/admin/gallery");
  return ok;
}

export async function setGalleryItemStatus(id: string, status: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = contentStatusSchema.safeParse(status);
  if (!parsed.success) return fail("Invalid status.");
  const supabase = await db();
  if (parsed.data === "published") {
    // Guard: published uploads require published media in the public bucket.
    const { data: item } = await supabase.from("gallery_items").select("source_type,media_id").eq("id", id).single();
    if (item?.source_type === "upload" && item.media_id) {
      const { data: media } = await supabase.from("media_assets").select("status,bucket").eq("id", item.media_id).single();
      if (!media || media.status !== "published" || media.bucket !== "media-public") {
        return fail("Publish the underlying media first (Media Library), then publish this gallery item.");
      }
    }
  }
  const { error } = await supabase.from("gallery_items").update({ status: parsed.data }).eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, parsed.data === "published" ? "publish" : "unpublish", "gallery_item", id);
  revalidatePublic("/gallery", "/sitemap.xml");
  revalidatePath("/admin/gallery");
  return ok;
}

export async function deleteGalleryItem(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await db();
  const { error } = await supabase.from("gallery_items").delete().eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "delete", "gallery_item", id);
  revalidatePublic("/gallery", "/sitemap.xml");
  revalidatePath("/admin/gallery");
  return ok;
}

/* ================= SERVICES ================= */

const departmentInput = z.object({
  name: z.string().trim().min(2).max(80),
  shortName: z.string().trim().max(40),
  title: z.string().trim().max(120),
  strapline: z.string().trim().max(400),
  description: z.string().trim().max(3000),
  accent: z.enum(["gold", "crimson", "violet", "electric"]),
});

export async function updateDepartment(id: string, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = departmentInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  const supabase = await db();
  const { error } = await supabase.from("service_departments").update({
    name: parsed.data.name, short_name: parsed.data.shortName, title: parsed.data.title,
    strapline: parsed.data.strapline, description: parsed.data.description, accent: parsed.data.accent,
  }).eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "edit", "department", id);
  revalidatePublic("/", "/about", "/services", "/sitemap.xml");
  revalidatePath("/admin/services");
  return ok;
}

const serviceInput = z.object({
  title: z.string().trim().min(2).max(160),
  summary: z.string().trim().max(600),
  deliverables: z.array(z.string().trim().min(1).max(200)).max(30),
});

export async function updateService(id: string, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = serviceInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  const supabase = await db();
  const { error } = await supabase.from("services")
    .update({ title: parsed.data.title, summary: parsed.data.summary, deliverables: parsed.data.deliverables })
    .eq("id", id).select("slug,department_id").single();
  if (error) return fail(error.message);
  await logActivity(admin, "edit", "service", id);
  revalidatePublic("/services", "/sitemap.xml");
  revalidatePath("/admin/services");
  return ok;
}

/* ================= BLOG ================= */

const postInput = z.object({
  title: z.string().trim().min(3, "Title is required").max(220),
  slug: z.string().trim().max(100).optional(),
  excerpt: z.string().trim().min(10, "Excerpt is required").max(600),
  body: z.array(z.string().max(20000)).min(1, "Body is required").max(300),
  categoryId: z.string().uuid().nullable().optional(),
  author: z.string().trim().min(2).max(120),
  coverMediaId: z.string().uuid().nullable().optional(),
  featured: z.boolean().optional().default(false),
  status: contentStatusSchema.optional().default("draft"),
  publishedAt: z.string().max(40).optional().default(""),
  seoTitle: z.string().trim().max(200).optional().default(""),
  seoDescription: z.string().trim().max(400).optional().default(""),
});

export async function savePost(id: string | null, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = postInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  const v = parsed.data;
  const slug = v.slug && slugSchema.safeParse(v.slug).success ? v.slug : slugify(v.title);
  const supabase = await db();
  const publishedAt = v.status === "published"
    ? (v.publishedAt ? new Date(v.publishedAt).toISOString() : new Date().toISOString())
    : v.publishedAt ? new Date(v.publishedAt).toISOString() : null;
  const payload = {
    title: v.title, slug, excerpt: v.excerpt, body: v.body, category_id: v.categoryId ?? null,
    author: v.author, cover_media_id: v.coverMediaId ?? null, featured: v.featured,
    status: v.status, published_at: publishedAt,
    seo_title: v.seoTitle || null, seo_description: v.seoDescription || null,
  };
  const { data, error } = id
    ? await supabase.from("blog_posts").update(payload).eq("id", id).select("id").single()
    : await supabase.from("blog_posts").insert(payload).select("id").single();
  if (error) return fail(error.message.includes("duplicate") ? "A post with that slug already exists." : error.message);
  await logActivity(admin, id ? "edit" : "create", "blog_post", data?.id as string, { slug, status: v.status });
  revalidatePublic("/insights", `/insights/${slug}`, "/sitemap.xml");
  revalidatePath("/admin/blog");
  return ok;
}

export async function setPostStatus(id: string, status: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = contentStatusSchema.safeParse(status);
  if (!parsed.success) return fail("Invalid status.");
  const supabase = await db();
  const patch: Record<string, unknown> = { status: parsed.data };
  if (parsed.data === "published") patch.published_at = new Date().toISOString();
  const { data, error } = await supabase.from("blog_posts").update(patch).eq("id", id).select("slug").single();
  if (error) return fail(error.message);
  await logActivity(admin, parsed.data === "published" ? "publish" : "unpublish", "blog_post", id);
  revalidatePublic("/insights", `/insights/${data?.slug ?? ""}`, "/sitemap.xml");
  revalidatePath("/admin/blog");
  return ok;
}

export async function deletePost(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await db();
  const { data } = await supabase.from("blog_posts").select("slug").eq("id", id).maybeSingle();
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "delete", "blog_post", id);
  revalidatePublic("/insights", `/insights/${data?.slug ?? ""}`, "/sitemap.xml");
  revalidatePath("/admin/blog");
  return ok;
}

/* ================= FAQS ================= */

const faqInput = z.object({
  question: z.string().trim().min(5).max(300),
  answer: z.string().trim().min(10).max(4000),
  isActive: z.boolean().optional().default(true),
});

export async function saveFaq(id: string | null, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = faqInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  const supabase = await db();
  const payload = { question: parsed.data.question, answer: parsed.data.answer, is_active: parsed.data.isActive };
  const { data, error } = id
    ? await supabase.from("faqs").update(payload).eq("id", id).select("id").single()
    : await supabase.from("faqs").insert({ ...payload, sort_order: 999 }).select("id").single();
  if (error) return fail(error.message);
  await logActivity(admin, id ? "edit" : "create", "faq", data?.id as string);
  revalidatePublic("/", "/sitemap.xml");
  revalidatePath("/admin/faqs");
  return ok;
}

export async function deleteFaq(id: string): Promise<ActionResult> {
  const admin = await requireAdmin();
  const supabase = await db();
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "delete", "faq", id);
  revalidatePublic("/", "/sitemap.xml");
  revalidatePath("/admin/faqs");
  return ok;
}

/* ================= TEAM ================= */

const teamInput = z.object({
  name: z.string().trim().min(2).max(120),
  displayName: z.string().trim().min(1).max(80),
  roles: z.array(z.string().trim().min(1).max(80)).max(6),
  credentialLine: z.string().trim().max(200),
  bio: z.string().trim().min(10).max(4000),
  focus: z.array(z.string().trim().min(1).max(80)).max(16),
  stack: z.array(z.string().trim().min(1).max(60)).max(20).optional().default([]),
  photoMediaId: z.string().uuid().nullable().optional(),
  objectPosition: z.string().trim().max(40).optional().default("50% 40%"),
  epithet: z.string().trim().max(80),
});

export async function updateTeamMember(id: string, input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = teamInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid input");
  const v = parsed.data;
  const supabase = await db();
  const { error } = await supabase.from("team_members").update({
    name: v.name, display_name: v.displayName, roles: v.roles, credential_line: v.credentialLine,
    bio: v.bio, focus: v.focus, stack: v.stack.length ? v.stack : null, photo_media_id: v.photoMediaId ?? null,
    object_position: v.objectPosition, epithet: v.epithet,
  }).eq("id", id);
  if (error) return fail(error.message);
  await logActivity(admin, "edit", "team_member", id);
  revalidatePublic("/", "/about", "/sitemap.xml");
  revalidatePath("/admin/team");
  return ok;
}

/* ================= SETTINGS ================= */

const settingsInput = z.object({
  phoneDisplay: z.string().trim().min(5).max(40),
  phoneTel: z.string().trim().min(5).max(40),
  whatsapp: projectUrlSchema.catch(""),
  email: z.string().trim().email().max(200),
  description: z.string().trim().max(400),
  footerNote: z.string().trim().max(160),
  instagram: z.union([projectUrlSchema, z.literal("")]).optional().default(""),
  facebook: z.union([projectUrlSchema, z.literal("")]).optional().default(""),
  linkedin: z.union([projectUrlSchema, z.literal("")]).optional().default(""),
  x: z.union([projectUrlSchema, z.literal("")]).optional().default(""),
  youtube: z.union([projectUrlSchema, z.literal("")]).optional().default(""),
});

export async function updateSettings(input: unknown): Promise<ActionResult> {
  const admin = await requireAdmin();
  const parsed = settingsInput.safeParse(input);
  if (!parsed.success) return fail(parsed.error.issues[0]?.message ?? "Invalid settings");
  const v = parsed.data;
  const supabase = await db();
  const { error } = await supabase.from("site_settings").upsert({
    id: 1,
    phone_display: v.phoneDisplay, phone_tel: v.phoneTel, whatsapp: v.whatsapp,
    email: v.email, description: v.description, footer_note: v.footerNote,
    instagram: v.instagram || null, facebook: v.facebook || null, linkedin: v.linkedin || null,
    x: v.x || null, youtube: v.youtube || null,
  });
  if (error) return fail(error.message);
  await logActivity(admin, "edit", "site_settings", "1");
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return ok;
}
