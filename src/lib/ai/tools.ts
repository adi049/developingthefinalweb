import "server-only";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { enquirySchema, projectUrlSchema, slugify } from "@/lib/admin/validation";
import { getSiteSettings } from "@/lib/repositories";
import {
  publishGalleryItem,
  publishMediaAsset,
  publishProject,
  validateGalleryItemPublishable,
  validateProjectPublishable,
} from "@/lib/admin/publish";

/**
 * Luna AI tool definitions + executors.
 *
 * Security posture:
 * - Public tools read ONLY published content through the privileged
 *   server client with explicit column selects. No raw SQL anywhere.
 * - create_enquiry re-validates with the same zod schema as the
 *   enquiry API route and refuses to write without explicit consent.
 * - Admin (Telegram) tools can read operational data and create drafts,
 *   but every publish/delete goes through the expiring confirmation
 *   flow owned by the Telegram layer (`ctx.createConfirmation`) — the
 *   model can never publish directly.
 */

export interface ToolContext {
  priv: SupabaseClient;
  source: "web" | "telegram" | "admin_test";
  sessionId: string | null;
  /** Telegram only: creates a confirmation record + sends inline buttons. */
  createConfirmation?: (req: {
    actionType: "publish_media" | "publish_project" | "publish_gallery_item" | "delete_media" | "delete_project";
    payload: Record<string, unknown>;
    label: string;
  }) => Promise<{ id: string }>;
}

type ToolDef = {
  type: "function";
  name: string;
  description: string;
  strict: true;
  parameters: Record<string, unknown>;
};

function fnTool(name: string, description: string, properties: Record<string, unknown>, required: string[]): ToolDef {
  return {
    type: "function",
    name,
    description,
    strict: true,
    parameters: { type: "object", properties, required, additionalProperties: false },
  };
}

const str = (description: string) => ({ type: "string", description });
const strOrNull = (description: string) => ({ type: ["string", "null"], description });

export const PUBLIC_TOOLS: ToolDef[] = [
  fnTool("get_agency_information", "High-level facts about Managed By Luna: what the studio is, its departments and positioning. Use for general questions about the agency.", {}, []),
  fnTool("search_services", "Search published services/capabilities by keyword (e.g. 'website', 'automation', 'reels', 'seo'). Returns matching services with summaries.", { query: str("Keyword(s) to search for") }, ["query"]),
  fnTool("get_service_details", "Full details for one published service capability, addressed by its slug (e.g. 'business-websites'). Also returns sibling capabilities in the same department.", { slug: str("Service capability slug") }, ["slug"]),
  fnTool("search_portfolio", "Search published portfolio projects. Optionally filter by keyword and/or portfolio category slug. Returns real, live projects only.", { query: strOrNull("Keyword or null"), categorySlug: strOrNull("Category slug or null") }, ["query", "categorySlug"]),
  fnTool("get_project_details", "Details of one published project by slug: description, scope of work and live website URL.", { slug: str("Project slug") }, ["slug"]),
  fnTool("get_faqs", "Published frequently-asked questions with answers (pricing process, timelines, support, etc.).", {}, []),
  fnTool("get_public_contact_information", "Verified public contact channels (phone, WhatsApp, email) and the contact page path.", {}, []),
  fnTool(
    "create_enquiry",
    "Creates a project enquiry in the studio inbox. ONLY call this after the user has explicitly confirmed consent to be contacted about their enquiry, and after collecting all fields. Never invent details — ask for anything missing.",
    {
      fullName: str("Visitor's full name"),
      email: str("Visitor's email address"),
      phone: str("Visitor's phone number (with country code if given)"),
      businessName: strOrNull("Business name or null"),
      service: str("Service they are interested in"),
      budgetRange: str("Budget range discussed, or 'Exploring'"),
      description: str("What they want to build/improve (at least a sentence)"),
      preferredContact: { type: "string", enum: ["whatsapp", "call", "email"], description: "Preferred contact channel" },
      consent: { type: "boolean", description: "True ONLY if the user explicitly agreed to be contacted" },
    },
    ["fullName", "email", "phone", "businessName", "service", "budgetRange", "description", "preferredContact", "consent"],
  ),
  fnTool(
    "request_human_handoff",
    "Requests a human follow-up when the user asks to speak to a person, or when you cannot help. Collect name and a reachable contact (phone/WhatsApp/email) first.",
    { name: str("Visitor's name"), contact: str("Phone, WhatsApp or email"), message: strOrNull("Anything the human should know, or null") },
    ["name", "contact", "message"],
  ),
];

export const ADMIN_TOOLS: ToolDef[] = [
  fnTool("get_recent_enquiries", "Latest website enquiries (owner-only). Set todayOnly=true for enquiries received since midnight server time.", { limit: { type: "integer", description: "How many (1-20)" }, todayOnly: { type: "boolean", description: "Only today's enquiries" } }, ["limit", "todayOnly"]),
  fnTool("get_counts", "Live operational counts: inquiries (new/total), published/draft projects, gallery items, blog posts, and open handoff requests.", {}, []),
  fnTool("search_projects_admin", "Search ALL projects (including drafts) by keyword and/or status. Owner-only.", { query: strOrNull("Keyword or null"), status: strOrNull("'draft' | 'published' | 'archived' or null") }, ["query", "status"]),
  fnTool("search_gallery_admin", "List gallery items, optionally filtered by status. Owner-only.", { status: strOrNull("'draft' | 'published' | 'archived' or null") }, ["status"]),
  fnTool("list_drafts", "List unpublished drafts of one kind: project, gallery or post. Owner-only.", { kind: { type: "string", enum: ["project", "gallery", "post"], description: "Content kind" } }, ["kind"]),
  fnTool(
    "create_project_draft",
    "Creates a new portfolio project as a DRAFT (never published directly). Collect title, description and project URL from the owner first; ask for anything missing instead of inventing it.",
    {
      title: str("Project title"),
      description: str("Project description"),
      projectUrl: str("Live project URL (http/https)"),
      categorySlug: strOrNull("Portfolio category slug if known, else null"),
      industry: strOrNull("Industry label or null"),
    },
    ["title", "description", "projectUrl", "categorySlug", "industry"],
  ),
  fnTool("request_publish_project", "Asks the owner to confirm publishing a project (confirmation buttons are sent to the chat; you cannot publish directly).", { projectId: str("Project UUID") }, ["projectId"]),
  fnTool("request_publish_media", "Asks the owner to confirm publishing a media asset (move to public bucket). You cannot publish directly.", { mediaId: str("Media asset UUID") }, ["mediaId"]),
  fnTool("request_publish_gallery_item", "Asks the owner to confirm publishing a gallery item. You cannot publish directly.", { galleryItemId: str("Gallery item UUID") }, ["galleryItemId"]),
];

/* ------------------------------------------------------------------ */
/* Executors                                                           */
/* ------------------------------------------------------------------ */

function err(message: string) {
  return { ok: false, error: message };
}

async function getAgencyInformation(ctx: ToolContext) {
  const [settings, { data: departments }] = await Promise.all([
    getSiteSettings(),
    ctx.priv
      .from("service_departments")
      .select("slug, name, title, strapline")
      .eq("status", "published")
      .order("sort_order"),
  ]);
  return {
    ok: true,
    agency: "Managed By Luna",
    description: settings.description,
    footerNote: settings.footerNote,
    departments: departments ?? [],
    contact: { phone: settings.phoneDisplay, email: settings.email, whatsapp: settings.whatsapp },
  };
}

async function searchServices(ctx: ToolContext, args: { query: string }) {
  const [{ data: services }, { data: departments }] = await Promise.all([
    ctx.priv.from("services").select("slug, title, summary, deliverables, department_id").eq("status", "published"),
    ctx.priv.from("service_departments").select("id, slug, name").eq("status", "published"),
  ]);
  const deptById = new Map((departments ?? []).map((d) => [d.id, d]));
  const q = args.query.toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);
  const scored = (services ?? [])
    .map((s) => {
      const hay = `${s.title} ${s.summary} ${(s.deliverables ?? []).join(" ")}`.toLowerCase();
      const score = tokens.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
      return { s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
  return {
    ok: true,
    results: scored.map(({ s }) => ({
      slug: s.slug,
      title: s.title,
      summary: s.summary,
      deliverables: s.deliverables ?? [],
      departmentSlug: deptById.get(s.department_id)?.slug ?? null,
      departmentName: deptById.get(s.department_id)?.name ?? null,
      path: deptById.get(s.department_id) ? `/services/${deptById.get(s.department_id)?.slug}/${s.slug}` : null,
    })),
  };
}

async function getServiceDetails(ctx: ToolContext, args: { slug: string }) {
  const { data: service } = await ctx.priv
    .from("services")
    .select("slug, title, summary, deliverables, department_id")
    .eq("slug", args.slug)
    .eq("status", "published")
    .maybeSingle();
  if (!service) return err("No published service with that slug. Use search_services to find the right one.");
  const { data: department } = await ctx.priv
    .from("service_departments")
    .select("slug, name, title, description")
    .eq("id", service.department_id)
    .maybeSingle();
  const { data: siblings } = await ctx.priv
    .from("services")
    .select("slug, title")
    .eq("department_id", service.department_id)
    .eq("status", "published")
    .order("sort_order");
  return {
    ok: true,
    service: { slug: service.slug, title: service.title, summary: service.summary, deliverables: service.deliverables ?? [] },
    department: department ?? null,
    siblings: siblings ?? [],
  };
}

async function searchPortfolio(ctx: ToolContext, args: { query: string | null; categorySlug: string | null }) {
  let q = ctx.priv
    .from("projects")
    .select("slug, title, description, industry, project_url, category_id")
    .eq("status", "published")
    .order("sort_order")
    .limit(24);
  if (args.categorySlug) {
    const { data: cat } = await ctx.priv.from("portfolio_categories").select("id").eq("slug", args.categorySlug).maybeSingle();
    if (!cat) return { ok: true, results: [], note: "Unknown category slug." };
    q = q.eq("category_id", cat.id);
  }
  const { data: projects } = await q;
  const { data: categories } = await ctx.priv.from("portfolio_categories").select("id, slug, name");
  const catById = new Map((categories ?? []).map((c) => [c.id, c]));
  let rows = projects ?? [];
  if (args.query) {
    const needle = args.query.toLowerCase();
    rows = rows.filter((p) => `${p.title} ${p.description} ${p.industry}`.toLowerCase().includes(needle));
  }
  return {
    ok: true,
    results: rows.slice(0, 10).map((p) => ({
      slug: p.slug,
      title: p.title,
      industry: p.industry,
      category: catById.get(p.category_id)?.name ?? null,
      description: p.description,
      liveUrl: p.project_url,
      path: `/work/${p.slug}`,
    })),
  };
}

async function getProjectDetails(ctx: ToolContext, args: { slug: string }) {
  const { data: project } = await ctx.priv
    .from("projects")
    .select("slug, title, description, industry, project_url, scope, status")
    .eq("slug", args.slug)
    .eq("status", "published")
    .maybeSingle();
  if (!project) return err("No published project with that slug. Use search_portfolio to find published work.");
  return { ok: true, project: { ...project, path: `/work/${project.slug}` } };
}

async function getFaqs(ctx: ToolContext) {
  const { data } = await ctx.priv
    .from("faqs")
    .select("question, answer")
    .eq("status", "published")
    .order("sort_order")
    .limit(20);
  return { ok: true, faqs: data ?? [] };
}

async function getPublicContact(ctx: ToolContext) {
  void ctx;
  const settings = await getSiteSettings();
  return {
    ok: true,
    contact: {
      phoneDisplay: settings.phoneDisplay,
      phoneTel: settings.phoneTel,
      whatsapp: settings.whatsapp,
      email: settings.email,
    },
    contactPage: "/contact",
  };
}

const createEnquirySchema = z.object({
  fullName: z.string().trim().min(1).max(120),
  email: z.string().trim().max(200),
  phone: z.string().trim().min(1).max(25),
  businessName: z.string().trim().max(160).nullable(),
  service: z.string().trim().min(1).max(160),
  budgetRange: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(5000),
  preferredContact: z.enum(["whatsapp", "call", "email"]),
  consent: z.boolean(),
});

async function createEnquiry(ctx: ToolContext, rawArgs: unknown) {
  const parsed = createEnquirySchema.safeParse(rawArgs);
  if (!parsed.success) return err("Enquiry fields are incomplete or invalid. Ask the user for the missing details.");
  const a = parsed.data;
  if (a.consent !== true) {
    return {
      ok: false,
      needsConsent: true,
      error: "Consent not confirmed. Ask the user: 'May the studio contact you about this enquiry?' and only retry with consent=true after they agree.",
    };
  }
  const validated = enquirySchema.safeParse({
    fullName: a.fullName,
    email: a.email,
    phone: a.phone,
    businessName: a.businessName ?? "",
    service: a.service,
    budgetRange: a.budgetRange,
    description: a.description,
    preferredContact: a.preferredContact,
    consent: true,
    website: "",
  });
  if (!validated.success) {
    return err(`Validation failed: ${validated.error.issues.map((i) => i.message).join(" ")}`);
  }
  const d = validated.data;
  const { data: row, error } = await ctx.priv
    .from("inquiries")
    .insert({
      full_name: d.fullName,
      email: d.email,
      phone: d.phone,
      business_name: d.businessName || null,
      service: d.service,
      budget_range: d.budgetRange,
      description: d.description,
      preferred_contact: d.preferredContact,
      consent: true,
      status: "new",
    })
    .select("id")
    .single();
  if (error || !row) return err("The enquiry could not be saved right now. Offer the WhatsApp/phone alternatives from get_public_contact_information.");
  const reference = `LUNA-${String(row.id).slice(0, 8).toUpperCase()}`;

  // Best-effort owner notification — must never affect the enquiry outcome.
  try {
    const { notifyOwners } = await import("@/lib/telegram/notify");
    await notifyOwners(
      "enquiry",
      [
        "New website enquiry",
        `Reference: ${reference}`,
        `Name: ${d.fullName}`,
        `Contact: ${d.phone} · ${d.email}`,
        `Service: ${d.service}`,
        `Budget: ${d.budgetRange}`,
        `Preferred: ${d.preferredContact}`,
        `Message: ${d.description.slice(0, 500)}`,
      ].join("\n"),
    );
  } catch {
    /* notification failures are logged inside notifyOwners */
  }
  return { ok: true, reference, message: "Enquiry saved. Share the reference with the user." };
}

const handoffSchema = z.object({
  name: z.string().trim().min(2).max(120),
  contact: z.string().trim().min(3).max(200),
  message: z.string().trim().max(2000).nullable(),
});

async function requestHandoff(ctx: ToolContext, rawArgs: unknown) {
  const parsed = handoffSchema.safeParse(rawArgs);
  if (!parsed.success) return err("I need the visitor's name and a reachable contact (phone/WhatsApp/email) before requesting a human.");
  const a = parsed.data;
  const { error } = await ctx.priv.from("human_handoff_requests").insert({
    session_id: ctx.sessionId,
    name: a.name,
    contact: a.contact,
    message: a.message ?? "",
  });
  if (error) return err("The handoff request could not be saved right now. Share the direct contact options instead.");
  try {
    const { notifyOwners } = await import("@/lib/telegram/notify");
    await notifyOwners(
      "handoff",
      ["Human callback requested via Luna AI", `Name: ${a.name}`, `Contact: ${a.contact}`, a.message ? `Message: ${a.message.slice(0, 400)}` : ""].filter(Boolean).join("\n"),
    );
  } catch {
    /* logged inside notifyOwners */
  }
  return { ok: true, message: "A human from the studio will reach out. Confirm this warmly and share direct contact options as a backup." };
}

/* ------------------------- admin (Telegram) tools ------------------------- */

async function getRecentEnquiries(ctx: ToolContext, args: { limit: number; todayOnly: boolean }) {
  const limit = Math.min(Math.max(Math.trunc(args.limit) || 10, 1), 20);
  let q = ctx.priv
    .from("inquiries")
    .select("id, full_name, email, phone, service, budget_range, description, preferred_contact, status, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (args.todayOnly) {
    const start = new Date();
    start.setUTCHours(0, 0, 0, 0);
    q = q.gte("created_at", start.toISOString());
  }
  const { data, error } = await q;
  if (error) return err("Could not read enquiries right now.");
  return {
    ok: true,
    enquiries: (data ?? []).map((r) => ({ ...r, description: (r.description ?? "").slice(0, 300) })),
  };
}

async function getCounts(ctx: ToolContext) {
  const count = async (table: "inquiries" | "projects" | "gallery_items" | "blog_posts" | "human_handoff_requests", column?: string, value?: string) => {
    let q = ctx.priv.from(table).select("id", { count: "exact", head: true });
    if (column && value) q = q.eq(column, value);
    const { count: total } = await q;
    return total ?? 0;
  };
  const [newInq, totalInq, pubProj, draftProj, pubGal, draftGal, pubPosts, draftPosts, handoffs] = await Promise.all([
    count("inquiries", "status", "new"),
    count("inquiries"),
    count("projects", "status", "published"),
    count("projects", "status", "draft"),
    count("gallery_items", "status", "published"),
    count("gallery_items", "status", "draft"),
    count("blog_posts", "status", "published"),
    count("blog_posts", "status", "draft"),
    count("human_handoff_requests", "status", "new"),
  ]);
  return { ok: true, counts: { newInquiries: newInq, totalInquiries: totalInq, publishedProjects: pubProj, draftProjects: draftProj, publishedGalleryItems: pubGal, draftGalleryItems: draftGal, publishedPosts: pubPosts, draftPosts: draftPosts, newHandoffRequests: handoffs } };
}

async function searchProjectsAdmin(ctx: ToolContext, args: { query: string | null; status: string | null }) {
  let q = ctx.priv.from("projects").select("id, slug, title, status, industry, project_url").order("updated_at", { ascending: false }).limit(15);
  if (args.status && ["draft", "published", "archived"].includes(args.status)) q = q.eq("status", args.status);
  const { data, error } = await q;
  if (error) return err("Could not read projects right now.");
  let rows = data ?? [];
  if (args.query) {
    const n = args.query.toLowerCase();
    rows = rows.filter((p) => `${p.title} ${p.industry} ${p.slug}`.toLowerCase().includes(n));
  }
  return { ok: true, projects: rows };
}

async function searchGalleryAdmin(ctx: ToolContext, args: { status: string | null }) {
  let q = ctx.priv.from("gallery_items").select("id, slug, title, status, kind").order("updated_at", { ascending: false }).limit(15);
  if (args.status && ["draft", "published", "archived"].includes(args.status)) q = q.eq("status", args.status);
  const { data, error } = await q;
  if (error) return err("Could not read gallery items right now.");
  return { ok: true, galleryItems: data ?? [] };
}

async function listDrafts(ctx: ToolContext, args: { kind: "project" | "gallery" | "post" }) {
  const table = args.kind === "project" ? "projects" : args.kind === "gallery" ? "gallery_items" : "blog_posts";
  const { data, error } = await ctx.priv.from(table).select("id, title, slug, status, updated_at").eq("status", "draft").order("updated_at", { ascending: false }).limit(15);
  if (error) return err("Could not read drafts right now.");
  return { ok: true, kind: args.kind, drafts: data ?? [] };
}

const createDraftSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().trim().min(10).max(5000),
  projectUrl: projectUrlSchema,
  categorySlug: z.string().trim().max(80).nullable(),
  industry: z.string().trim().max(120).nullable(),
});

async function createProjectDraft(ctx: ToolContext, rawArgs: unknown) {
  const parsed = createDraftSchema.safeParse(rawArgs);
  if (!parsed.success) return err(`Draft fields invalid: ${parsed.error.issues.map((i) => i.message).join(" ")} Ask the owner for corrected values.`);
  const a = parsed.data;

  let categoryId: string | null = null;
  if (a.categorySlug) {
    const { data: cat } = await ctx.priv.from("portfolio_categories").select("id, slug, name").eq("slug", a.categorySlug).maybeSingle();
    if (!cat) {
      const { data: cats } = await ctx.priv.from("portfolio_categories").select("slug, name");
      return { ok: false, error: `Unknown category "${a.categorySlug}". Available: ${(cats ?? []).map((c) => `${c.slug} (${c.name})`).join(", ")}` };
    }
    categoryId = cat.id;
  }

  const baseSlug = slugify(a.title) || "project";
  let slug = baseSlug;
  for (let i = 2; i <= 20; i++) {
    const { data: existing } = await ctx.priv.from("projects").select("id").eq("slug", slug).maybeSingle();
    if (!existing) break;
    slug = `${baseSlug}-${i}`;
  }

  const { data: row, error } = await ctx.priv
    .from("projects")
    .insert({
      title: a.title,
      slug,
      description: a.description,
      project_url: a.projectUrl,
      category_id: categoryId,
      industry: a.industry ?? "",
      status: "draft",
    })
    .select("id, slug, status")
    .single();
  if (error || !row) return err("The draft could not be created. Check the fields and try again, or use the admin dashboard.");
  return { ok: true, draft: row, message: "Draft created (unpublished). Tell the owner it is saved as a draft and can be completed/published from the admin dashboard or via a publish confirmation." };
}

async function requestPublishProject(ctx: ToolContext, args: { projectId: string }) {
  if (!ctx.createConfirmation) return err("Confirmation flow is unavailable in this context.");
  const check = await validateProjectPublishable(ctx.priv, args.projectId);
  if (!check.ok) return { ok: false, blocked: true, error: check.reason };
  const { id } = await ctx.createConfirmation({
    actionType: "publish_project",
    payload: { projectId: args.projectId },
    label: "Publish project",
  });
  return { ok: true, confirmationRequested: true, confirmationId: id, message: "A confirmation button was sent to the owner. Tell them to tap it to publish." };
}

async function requestPublishMedia(ctx: ToolContext, args: { mediaId: string }) {
  if (!ctx.createConfirmation) return err("Confirmation flow is unavailable in this context.");
  const { data: media } = await ctx.priv.from("media_assets").select("id, title, status, bucket").eq("id", args.mediaId).maybeSingle();
  if (!media) return err("Media asset not found.");
  if (media.status === "published" && media.bucket === "media-public") return { ok: true, alreadyPublished: true };
  const { id } = await ctx.createConfirmation({ actionType: "publish_media", payload: { mediaId: args.mediaId }, label: `Publish media “${media.title}”` });
  return { ok: true, confirmationRequested: true, confirmationId: id, message: "A confirmation button was sent to the owner. Tell them to tap it to publish." };
}

async function requestPublishGalleryItem(ctx: ToolContext, args: { galleryItemId: string }) {
  if (!ctx.createConfirmation) return err("Confirmation flow is unavailable in this context.");
  const check = await validateGalleryItemPublishable(ctx.priv, args.galleryItemId);
  if (!check.ok) return { ok: false, blocked: true, error: check.reason };
  const { id } = await ctx.createConfirmation({ actionType: "publish_gallery_item", payload: { galleryItemId: args.galleryItemId }, label: "Publish gallery item" });
  return { ok: true, confirmationRequested: true, confirmationId: id, message: "A confirmation button was sent to the owner. Tell them to tap it to publish." };
}

/* ------------------------------------------------------------------ */
/* Dispatcher                                                          */
/* ------------------------------------------------------------------ */

const EXECUTORS: Record<string, (ctx: ToolContext, args: never) => Promise<unknown>> = {
  get_agency_information: (ctx) => getAgencyInformation(ctx),
  search_services: (ctx, args: { query: string }) => searchServices(ctx, args),
  get_service_details: (ctx, args: { slug: string }) => getServiceDetails(ctx, args),
  search_portfolio: (ctx, args: { query: string | null; categorySlug: string | null }) => searchPortfolio(ctx, args),
  get_project_details: (ctx, args: { slug: string }) => getProjectDetails(ctx, args),
  get_faqs: (ctx) => getFaqs(ctx),
  get_public_contact_information: (ctx) => getPublicContact(ctx),
  create_enquiry: (ctx, args: never) => createEnquiry(ctx, args),
  request_human_handoff: (ctx, args: never) => requestHandoff(ctx, args),
  get_recent_enquiries: (ctx, args: { limit: number; todayOnly: boolean }) => getRecentEnquiries(ctx, args),
  get_counts: (ctx) => getCounts(ctx),
  search_projects_admin: (ctx, args: { query: string | null; status: string | null }) => searchProjectsAdmin(ctx, args),
  search_gallery_admin: (ctx, args: { status: string | null }) => searchGalleryAdmin(ctx, args),
  list_drafts: (ctx, args: { kind: "project" | "gallery" | "post" }) => listDrafts(ctx, args),
  create_project_draft: (ctx, args: never) => createProjectDraft(ctx, args),
  request_publish_project: (ctx, args: { projectId: string }) => requestPublishProject(ctx, args),
  request_publish_media: (ctx, args: { mediaId: string }) => requestPublishMedia(ctx, args),
  request_publish_gallery_item: (ctx, args: { galleryItemId: string }) => requestPublishGalleryItem(ctx, args),
};

export async function executeTool(name: string, rawArgs: unknown, ctx: ToolContext): Promise<unknown> {
  const fn = EXECUTORS[name];
  if (!fn) return err(`Unknown tool: ${name}`);
  try {
    return await fn(ctx, rawArgs as never);
  } catch {
    return err("Tool execution failed unexpectedly. Try again or use the admin dashboard.");
  }
}

export { publishProject, publishMediaAsset, publishGalleryItem };
