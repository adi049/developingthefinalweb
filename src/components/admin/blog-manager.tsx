"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, Eye, Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import type { BlogCategory, BlogPost } from "@/lib/types";
import { deletePost, setPostStatus } from "@/lib/admin/actions";
import { AdminEmpty, ConfirmDialog, StatusBadge } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";

export function BlogManager({ posts, categories }: { posts: BlogPost[]; categories: BlogCategory[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [confirmDelete, setConfirmDelete] = useState<BlogPost | null>(null);

  const catName = (id?: string) => categories.find((c) => c.id === id)?.name ?? "Uncategorized";

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const inStatus = filter === "all" || p.status === filter;
      const inQuery = !q || `${p.title} ${p.author} ${p.excerpt}`.toLowerCase().includes(q);
      return inStatus && inQuery;
    });
  }, [posts, query, filter]);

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
          <span className="sr-only">Search articles</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, author, excerpt…" className="h-11 w-full rounded-full border border-ink/15 bg-surface pr-4 pl-11 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none" />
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
        <Link href="/admin/blog/new" className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-bright px-6 font-cinzel text-[11px] font-bold tracking-[0.18em] text-[#241a05] uppercase shadow-lift transition hover:brightness-110">
          <Plus className="h-4 w-4" aria-hidden /> New Article
        </Link>
      </div>

      {visible.length === 0 ? (
        <div className="mt-6">
          <AdminEmpty title={posts.length === 0 ? "No articles yet" : "Nothing matches"} detail={posts.length === 0 ? "Write the first insight — it reaches /insights only after publishing." : "Try a different search or status filter."} />
        </div>
      ) : (
        <ul className="mt-6 space-y-3.5">
          {visible.map((p) => (
            <li key={p.id} className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-line bg-surface p-4.5 shadow-lift sm:flex-row sm:items-center sm:p-5">
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2.5">
                  <span className="truncate font-display text-[18px] font-bold text-ink">{p.title}</span>
                  <StatusBadge status={p.status ?? "draft"} />
                  {p.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2 py-0.5 font-cinzel text-[9px] font-bold tracking-[0.14em] text-gold-dark uppercase">
                      <Star className="h-3 w-3" aria-hidden /> Featured
                    </span>
                  )}
                </p>
                <p className="mt-0.5 truncate text-[13px] text-ink-faint">{catName(p.categoryId)} · {p.author} · {p.publishedAt || "No publish date"}</p>
                <p className="mt-0.5 line-clamp-1 text-sm text-ink-soft">{p.excerpt}</p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                <Link href={`/admin/blog/${p.id}`} className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-gold">
                  <Pencil className="h-3.5 w-3.5" aria-hidden /> Edit
                </Link>
                {p.status !== "published" ? (
                  <button type="button" disabled={pending} onClick={() => void run(() => setPostStatus(p.id!, "published"), "Published — live in Insights.")} className="inline-flex items-center gap-1.5 rounded-full bg-abyss px-3.5 py-2 text-xs font-semibold text-ivory disabled:opacity-50">
                    <Eye className="h-3.5 w-3.5" aria-hidden /> Publish
                  </button>
                ) : (
                  <>
                    <Link href={`/insights/${p.slug}`} className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/30 px-3.5 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-600/8">
                      <Eye className="h-3.5 w-3.5" aria-hidden /> View
                    </Link>
                    <button type="button" disabled={pending} onClick={() => void run(() => setPostStatus(p.id!, "draft"), "Unpublished — draft only.")} className="rounded-full border border-ink/20 px-3.5 py-2 text-xs font-semibold text-ink disabled:opacity-50">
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
        body="This permanently deletes the article. The deletion is recorded in the activity log."
        confirmLabel="Delete article"
        busy={pending}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => { const id = confirmDelete?.id; if (id) void run(() => deletePost(id), "Article deleted."); setConfirmDelete(null); }}
      />
    </div>
  );
}
