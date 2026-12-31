"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, Eye, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import type { AdminProjectRow } from "@/lib/admin/queries";
import { deleteProject, setProjectStatus } from "@/lib/admin/actions";
import { AdminEmpty, ConfirmDialog, StatusBadge } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { cn } from "@/lib/utils";

export function ProjectsManager({ projects }: { projects: AdminProjectRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [confirmDelete, setConfirmDelete] = useState<AdminProjectRow | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      const inStatus = filter === "all" || p.status === filter;
      const inQuery = !q || `${p.title} ${p.categoryName} ${p.industry} ${p.slug}`.toLowerCase().includes(q);
      return inStatus && inQuery;
    });
  }, [projects, query, filter]);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done: string) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return toast(res.error ?? "Something went wrong.", "error");
      toast(done);
      router.refresh();
    });

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search projects</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, category, industry…" className="h-11 w-full rounded-full border border-ink/15 bg-surface pr-4 pl-11 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none" />
        </label>
        <label className="relative sm:w-48">
          <span className="sr-only">Filter by status</span>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="h-11 w-full appearance-none rounded-full border border-ink/15 bg-surface px-4 pr-10 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none">
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
        </label>
        <Link href="/admin/projects/new" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-bright px-6 font-cinzel text-[11px] font-bold tracking-[0.18em] text-[#241a05] uppercase shadow-lift transition hover:brightness-110">
          <Plus className="h-4 w-4" aria-hidden /> New Project
        </Link>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6">
          <AdminEmpty title={projects.length === 0 ? "No projects yet" : "Nothing matches"} detail={projects.length === 0 ? "Create the first case study — it appears on /work only after you publish it." : "Try a different search or status filter."} />
        </div>
      ) : (
        <ul className="mt-6 space-y-3.5">
          {visible.map((p) => (
            <li key={p.id} className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-4.5 shadow-lift sm:flex-row sm:items-center sm:p-5">
              <span className="relative hidden h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-abyss sm:block" aria-hidden>
                {p.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- storage covers
                  <img src={p.coverUrl} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center font-mono text-[10px] text-ivory/60">NO COVER</span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2.5">
                  <span className="truncate font-display text-[18px] font-bold text-ink">{p.title}</span>
                  <StatusBadge status={p.status} />
                  {p.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2 py-0.5 font-cinzel text-[9px] font-bold tracking-[0.14em] text-gold-dark uppercase">
                      <Star className="h-3 w-3" aria-hidden /> Featured
                    </span>
                  )}
                </p>
                <p className="mt-0.5 truncate text-[13px] text-ink-faint">
                  {p.categoryName} · {p.industry || "—"} · Order #{p.sortOrder}
                </p>
                <p className="mt-0.5 line-clamp-1 text-sm text-ink-soft">{p.summary}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                <Link href={`/admin/projects/${p.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-gold">
                  <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
                </Link>
                {p.status !== "published" ? (
                  <button type="button" disabled={pending} onClick={() => void run(() => setProjectStatus(p.id, "published"), "Published — live on /work.")} className="inline-flex items-center gap-1.5 rounded-full bg-abyss px-3.5 py-2 text-xs font-semibold text-ivory disabled:opacity-50">
                    <Eye className="h-3.5 w-3.5" aria-hidden /> Publish
                  </button>
                ) : (
                  <>
                    <Link href={`/work/${p.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-600/8">
                      <Eye className="h-3.5 w-3.5" aria-hidden /> View
                    </Link>
                    <button type="button" disabled={pending} onClick={() => void run(() => setProjectStatus(p.id, "draft"), "Unpublished — draft only.")} className={cn("rounded-full border border-ink/20 px-3.5 py-2 text-xs font-semibold text-ink disabled:opacity-50")}>
                      Unpublish
                    </button>
                  </>
                )}
                <button type="button" onClick={() => setConfirmDelete(p)} aria-label={`Delete ${p.title}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-crimson/30 text-crimson transition-colors hover:bg-crimson/5">
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title={`Delete “${confirmDelete?.title}”?`}
        body="This permanently deletes the project and its media links. Media files themselves stay in the Media Library."
        confirmLabel="Delete project"
        busy={pending}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => { if (confirmDelete) void run(() => deleteProject(confirmDelete.id), "Project deleted."); setConfirmDelete(null); }}
      />
    </div>
  );
}
