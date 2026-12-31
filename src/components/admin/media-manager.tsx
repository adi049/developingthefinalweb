"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Eye, EyeOff, Film, Pencil, Search, Trash2 } from "lucide-react";
import type { AdminMediaRow } from "@/lib/admin/queries";
import { deleteMedia, setMediaPublished, updateMediaMeta } from "@/lib/admin/actions";
import { AdminButton, AdminEmpty, ConfirmDialog, StatusBadge, adminInputClass } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { cn } from "@/lib/utils";

function fmtSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

/** Media library: preview, search/filter/sort, publish (moves private→public), delete. */
export function MediaManager({ media }: { media: AdminMediaRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [confirmDelete, setConfirmDelete] = useState<AdminMediaRow | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [meta, setMeta] = useState<Record<string, { title: string; altText: string; caption: string }>>({});

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = media.filter((m) => {
      const inKind = kindFilter === "all" || m.kind === kindFilter;
      const inQuery = !q || `${m.title} ${m.altText} ${m.caption} ${m.mimeType}`.toLowerCase().includes(q);
      return inKind && inQuery;
    });
    return [...rows].sort((a, b) => {
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "largest") return b.fileSize - a.fileSize;
      if (sort === "smallest") return a.fileSize - b.fileSize;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [media, query, kindFilter, sort]);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done: string) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return toast(res.error ?? "Something went wrong.", "error");
      toast(done);
      router.refresh();
    });

  const getMeta = (m: AdminMediaRow) => meta[m.id] ?? { title: m.title, altText: m.altText, caption: m.caption };

  return (
    <div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search media</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, alt text, type…" className="h-11 w-full rounded-full border border-ink/15 bg-surface pr-4 pl-11 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none" />
        </label>
        <label className="relative md:w-44">
          <span className="sr-only">Filter by kind</span>
          <select value={kindFilter} onChange={(e) => setKindFilter(e.target.value)} className="h-11 w-full appearance-none rounded-full border border-ink/15 bg-surface px-4 pr-10 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none">
            <option value="all">All media</option>
            <option value="image">Images</option>
            <option value="video">Videos</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
        </label>
        <label className="relative md:w-48">
          <span className="sr-only">Sort media</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="h-11 w-full appearance-none rounded-full border border-ink/15 bg-surface px-4 pr-10 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none">
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="largest">Largest first</option>
            <option value="smallest">Smallest first</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
        </label>
      </div>

      <p className="mt-4 font-mono text-xs tracking-[0.16em] text-ink-faint uppercase" aria-live="polite">
        {visible.length} of {media.length} files · drafts live in private storage and are never public
      </p>

      {visible.length === 0 ? (
        <div className="mt-6">
          <AdminEmpty title={media.length === 0 ? "Library is empty" : "Nothing matches"} detail={media.length === 0 ? "Upload your first image or short video above. Publishing moves it to public storage." : "Try a different search, kind filter or sort."} />
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((m) => {
            const draft = getMeta(m);
            const isEditing = editing === m.id;
            const isPublic = m.status === "published" && m.bucket === "media-public";
            return (
              <li key={m.id} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-lift">
                <div className="relative aspect-[16/10] bg-abyss">
                  {m.kind === "video" ? (
                    m.publicUrl ? (
                      <video src={m.publicUrl} controls playsInline preload="metadata" className="h-full w-full object-cover" aria-label={m.altText || m.title} />
                    ) : (
                      <span className="flex h-full flex-col items-center justify-center gap-2 text-ivory/75">
                        <Film className="h-8 w-8" aria-hidden />
                        <span className="font-mono text-[11px]">PRIVATE VIDEO DRAFT</span>
                      </span>
                    )
                  ) : m.publicUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element -- storage previews
                    <img src={m.publicUrl} alt={m.altText} className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full items-center justify-center px-4 text-center font-mono text-[11px] text-ivory/70">PRIVATE IMAGE DRAFT</span>
                  )}
                  <span className="absolute top-2.5 left-2.5"><StatusBadge status={m.status} /></span>
                  <span className="absolute right-2.5 bottom-2.5 rounded-full bg-abyss/70 px-2.5 py-1 font-mono text-[10px] text-ivory backdrop-blur">
                    {m.mimeType.replace("image/", "").replace("video/", "")} · {fmtSize(m.fileSize)}
                  </span>
                </div>
                <div className="p-4.5">
                  {isEditing ? (
                    <div className="space-y-3">
                      <input value={draft.title} onChange={(e) => setMeta((s) => ({ ...s, [m.id]: { ...getMeta(m), title: e.target.value } }))} className={adminInputClass} aria-label="Media title" placeholder="Title" />
                      <input value={draft.altText} onChange={(e) => setMeta((s) => ({ ...s, [m.id]: { ...getMeta(m), altText: e.target.value } }))} className={adminInputClass} aria-label="Alt text" placeholder="Alt text (accessibility)" />
                      <input value={draft.caption} onChange={(e) => setMeta((s) => ({ ...s, [m.id]: { ...getMeta(m), caption: e.target.value } }))} className={adminInputClass} aria-label="Caption" placeholder="Caption" />
                      <div className="flex gap-2">
                        <AdminButton variant="dark" loading={pending} onClick={() => { setEditing(null); void run(() => updateMediaMeta(m.id, getMeta(m)), "Media details saved."); }}>Save</AdminButton>
                        <AdminButton variant="outline" onClick={() => setEditing(null)}>Cancel</AdminButton>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="truncate font-display text-[16px] font-bold text-ink">{m.title}</p>
                      <p className="mt-0.5 line-clamp-1 text-xs text-ink-faint">{m.altText || m.caption || "No alt text yet"}</p>
                      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
                        {!isPublic ? (
                          <button type="button" disabled={pending} onClick={() => void run(() => setMediaPublished(m.id, true), "Published — now publicly reachable.")} className="inline-flex items-center gap-1.5 rounded-full bg-abyss px-3.5 py-1.5 text-xs font-semibold text-ivory transition-opacity disabled:opacity-50">
                            <Eye className="h-3.5 w-3.5" aria-hidden /> Publish
                          </button>
                        ) : (
                          <button type="button" disabled={pending} onClick={() => void run(() => setMediaPublished(m.id, false), "Unpublished — back to private storage.")} className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-gold disabled:opacity-50">
                            <EyeOff className="h-3.5 w-3.5" aria-hidden /> Unpublish
                          </button>
                        )}
                        <button type="button" onClick={() => setEditing(m.id)} className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-gold">
                          <Pencil className="h-3.5 w-3.5" aria-hidden /> Details
                        </button>
                        <button type="button" onClick={() => setConfirmDelete(m)} aria-label={`Delete ${m.title}`} className="ml-auto flex h-8 w-8 items-center justify-center rounded-full border border-crimson/30 text-crimson transition-colors hover:bg-crimson/5">
                          <Trash2 className="h-4 w-4" aria-hidden />
                        </button>
                      </div>
                      <p className={cn("mt-3 font-mono text-[10px] break-all text-ink-faint")}>{m.bucket}/{m.storagePath}</p>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title={`Delete “${confirmDelete?.title}”?`}
        body="The file and its library record will be permanently deleted. If it is attached to a project or gallery item, deletion is blocked until you detach it there first."
        confirmLabel="Delete media"
        busy={pending}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => { if (confirmDelete) void run(() => deleteMedia(confirmDelete.id), "Media deleted."); setConfirmDelete(null); }}
      />
    </div>
  );
}
