"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Eye, Link2, Plus, Trash2, X } from "lucide-react";
import type { AdminMediaRow, AdminProjectMediaRow, AdminProjectRow } from "@/lib/admin/queries";
import type { PortfolioCategory } from "@/lib/types";
import { attachProjectMedia, removeProjectMedia, saveProject, setProjectStatus } from "@/lib/admin/actions";
import { MediaPicker } from "@/components/admin/media-picker";
import { AdminButton, AdminField, StatusBadge, adminInputClass, adminTextareaClass } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { cn } from "@/lib/utils";

interface ProjectFormProps {
  project: AdminProjectRow | null;
  categories: PortfolioCategory[];
  media: AdminMediaRow[];
  attached: AdminProjectMediaRow[];
}

export function ProjectForm({ project, categories, media, attached }: ProjectFormProps) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const isNew = !project;

  const [form, setForm] = useState({
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    categoryId: project?.categoryId ?? categories[0]?.id ?? "",
    summary: project?.summary ?? "",
    description: project?.description ?? "",
    industry: project?.industry ?? "",
    projectUrl: project?.projectUrl ?? "https://",
    coverMediaId: project?.coverMediaId ?? null as string | null,
    technologiesText: (project?.technologies ?? []).join("\n"),
    featured: project?.featured ?? false,
    status: (project?.status as "draft" | "published" | "archived") ?? "draft",
    sortOrder: project?.sortOrder ?? 0,
    seoTitle: project?.seoTitle ?? "",
    seoDescription: project?.seoDescription ?? "",
  });
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const [attachId, setAttachId] = useState<string | null>(null);
  const [attachKind, setAttachKind] = useState<"screenshot" | "photo" | "video" | "cover">("screenshot");

  const payload = useMemo(
    () => ({
      title: form.title,
      slug: form.slug,
      categoryId: form.categoryId,
      summary: form.summary,
      description: form.description,
      industry: form.industry,
      projectUrl: form.projectUrl,
      coverMediaId: form.coverMediaId,
      technologies: form.technologiesText.split("\n").map((s) => s.trim()).filter(Boolean),
      featured: form.featured,
      status: form.status,
      sortOrder: Number(form.sortOrder) || 0,
      seoTitle: form.seoTitle,
      seoDescription: form.seoDescription,
    }),
    [form],
  );

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done: string) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return toast(res.error ?? "Something went wrong.", "error");
      toast(done);
      router.refresh();
    });

  const handleSave = () =>
    run(async () => {
      const res = await saveProject(project?.id ?? null, payload);
      if (res.ok && isNew) router.push("/admin/projects");
      if (res.ok) start(() => router.refresh());
      return res;
    }, form.status === "published" ? "Project saved & published — live on /work." : "Project saved as draft.");

  return (
    <div className="space-y-8">
      <section className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-8" aria-label="Project details">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-bold text-ink">Project details</h2>
          {project && <StatusBadge status={project.status} />}
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <AdminField label="Title *">
            <input value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Project title" className={adminInputClass} />
          </AdminField>
          <AdminField label="Slug" hint="Leave blank to generate from the title.">
            <input value={form.slug} onChange={(e) => set("slug", e.target.value)} placeholder="project-slug" className={adminInputClass} />
          </AdminField>
          <AdminField label="Category *">
            <select value={form.categoryId} onChange={(e) => set("categoryId", e.target.value)} className={cn(adminInputClass, "appearance-none")} aria-label="Project category">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </AdminField>
          <AdminField label="Industry">
            <input value={form.industry} onChange={(e) => set("industry", e.target.value)} placeholder="e.g. Healthcare / Clinic" className={adminInputClass} />
          </AdminField>
          <AdminField label="Live website URL *" hint="Only http:// or https:// URLs are accepted.">
            <input value={form.projectUrl} onChange={(e) => set("projectUrl", e.target.value)} placeholder="https://example.com" className={adminInputClass} inputMode="url" />
          </AdminField>
          <AdminField label="Sort order" hint="Lower appears first.">
            <input type="number" min={0} value={form.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} className={adminInputClass} />
          </AdminField>
          <div className="md:col-span-2">
            <AdminField label="Summary (short)">
              <input value={form.summary} onChange={(e) => set("summary", e.target.value)} placeholder="One-line summary for cards and previews" className={adminInputClass} />
            </AdminField>
          </div>
          <div className="md:col-span-2">
            <AdminField label="Description *">
              <textarea rows={6} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="What was built, for whom, and how it works…" className={adminTextareaClass} />
            </AdminField>
          </div>
          <div className="md:col-span-2">
            <AdminField label="Technologies / deliverables" hint="One per line. Shown as the project scope on the public case study.">
              <textarea rows={4} value={form.technologiesText} onChange={(e) => set("technologiesText", e.target.value)} placeholder={"Web design\nResponsive development"} className={adminTextareaClass} />
            </AdminField>
          </div>
          <AdminField label="SEO title">
            <input value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} className={adminInputClass} />
          </AdminField>
          <AdminField label="SEO description">
            <input value={form.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} className={adminInputClass} />
          </AdminField>
          <label className="flex items-center gap-2.5 text-sm font-medium text-ink md:col-span-2">
            <input type="checkbox" checked={form.featured} onChange={(e) => set("featured", e.target.checked)} className="h-5 w-5 accent-[#9f1239]" />
            Featured project (highlighted on the homepage)
          </label>
          <div className="md:col-span-2">
            <p className="mb-2 font-cinzel text-[11px] font-bold tracking-[0.18em] text-ink uppercase">Status</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Project status">
              {(["draft", "published", "archived"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={form.status === s}
                  onClick={() => set("status", s)}
                  className={cn(
                    "rounded-full border px-4.5 py-2 font-cinzel text-[11px] font-bold tracking-[0.16em] uppercase capitalize transition-all",
                    form.status === s ? "border-abyss bg-abyss text-ivory" : "border-ink/20 text-ink-soft hover:border-gold",
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-line pt-6">
          <AdminButton loading={pending} onClick={handleSave}>{isNew ? "Create Project" : "Save Project"}</AdminButton>
          {project && form.projectUrl.startsWith("http") && (
            <a href={form.projectUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full border border-ink/20 px-5 font-cinzel text-[11px] font-bold tracking-[0.16em] text-ink uppercase transition-colors hover:border-gold">
              <Link2 className="h-4 w-4" aria-hidden /> Live Site
            </a>
          )}
          {project?.status === "published" && (
            <Link href={`/work/${project.slug}`} className="inline-flex h-10 items-center gap-2 rounded-full border border-emerald-600/30 px-5 font-cinzel text-[11px] font-bold tracking-[0.16em] text-emerald-700 uppercase transition-colors hover:bg-emerald-600/8">
              <Eye className="h-4 w-4" aria-hidden /> Preview Public Page
            </Link>
          )}
          {project && project.status !== "published" && (
            <AdminButton variant="dark" loading={pending} onClick={() => run(() => setProjectStatus(project.id, "published"), "Project published — now live on /work.")}>
              Publish Now
            </AdminButton>
          )}
        </div>
      </section>

      <section className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-8" aria-label="Cover image">
        <h2 className="font-display text-xl font-bold text-ink">Cover image</h2>
        <p className="mt-1.5 text-sm text-ink-soft">
          Pick published media for the public cover. Drafts stay private until you publish them in the Media Library.
        </p>
        <div className="mt-5">
          <MediaPicker media={media} value={form.coverMediaId} onChange={(id) => set("coverMediaId", id)} kindFilter="image" />
        </div>
      </section>

      {project && (
        <section className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-8" aria-label="Attached project media">
          <h2 className="font-display text-xl font-bold text-ink">Attached media ({attached.length})</h2>
          <p className="mt-1.5 text-sm text-ink-soft">Screenshots, photographs and videos shown in the public case-study gallery.</p>
          {attached.length > 0 ? (
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {attached.map((a) => (
                <li key={a.id} className="group relative overflow-hidden rounded-2xl border border-line bg-abyss">
                  {a.mediaKind === "video" ? (
                    <video src={a.url ?? undefined} controls playsInline preload="metadata" className="aspect-[16/10] w-full object-cover" aria-label={a.altText || "Project video"} />
                  ) : a.url ? (
                    // eslint-disable-next-line @next/next/no-img-element -- storage previews
                    <img src={a.url} alt={a.altText} className="aspect-[16/10] w-full object-cover" />
                  ) : (
                    <span className="flex aspect-[16/10] items-center justify-center px-3 text-center text-xs text-ivory/70">Private draft — publish in Media Library</span>
                  )}
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-abyss/70 px-2.5 py-1 font-cinzel text-[9px] font-bold tracking-[0.16em] text-gold-pale uppercase backdrop-blur">
                    {a.kind}
                  </span>
                  <button
                    type="button"
                    onClick={() => run(() => removeProjectMedia(a.id, project.id), "Media detached.")}
                    aria-label={`Detach ${a.altText || "media item"}`}
                    className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-crimson text-white opacity-0 shadow transition-opacity group-hover:opacity-100 focus:opacity-100"
                  >
                    <X className="h-4 w-4" aria-hidden />
                  </button>
                  {a.caption && <span className="block bg-surface px-3.5 py-2.5 text-xs text-ink-soft">{a.caption}</span>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-ink/20 px-5 py-8 text-center text-sm text-ink-soft">No media attached yet.</p>
          )}

          <div className="mt-7 border-t border-line pt-6">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <Plus className="h-5 w-5 text-gold" aria-hidden /> Attach media
            </h3>
            <div className="mt-4">
              <MediaPicker media={media} value={attachId} onChange={setAttachId} />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-sm text-ink">
                <span className="font-cinzel text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase">Kind</span>
                <select value={attachKind} onChange={(e) => setAttachKind(e.target.value as typeof attachKind)} className={cn(adminInputClass, "h-10 w-auto appearance-none pr-8")} aria-label="Attachment kind">
                  <option value="screenshot">Screenshot</option>
                  <option value="photo">Photograph</option>
                  <option value="video">Video</option>
                  <option value="cover">Cover</option>
                </select>
              </label>
              <AdminButton
                variant="dark"
                loading={pending}
                disabled={!attachId}
                onClick={() => {
                  if (!attachId) return;
                  void run(async () => {
                    const res = await attachProjectMedia(project.id, { mediaId: attachId, kind: attachKind });
                    if (res.ok) setAttachId(null);
                    return res;
                  }, "Media attached to project.");
                }}
              >
                Attach to Project
              </AdminButton>
              <span className="inline-flex items-center gap-1.5 text-xs text-ink-faint">
                <Trash2 className="h-3.5 w-3.5" aria-hidden /> Remove with the × on any tile.
              </span>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
