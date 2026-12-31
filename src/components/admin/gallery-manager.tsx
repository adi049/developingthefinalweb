"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Eye, EyeOff, Link2, Plus, Search, Star, Trash2, X } from "lucide-react";
import type { AdminMediaRow } from "@/lib/admin/queries";
import type { GalleryCategory, GalleryItem } from "@/lib/types";
import { deleteGalleryItem, saveGalleryItem, setGalleryItemStatus } from "@/lib/admin/actions";
import { MediaPicker } from "@/components/admin/media-picker";
import { AdminButton, AdminField, AdminEmpty, ConfirmDialog, StatusBadge, adminInputClass, adminTextareaClass } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { cn } from "@/lib/utils";

interface Draft {
  title: string; description: string; caption: string; altText: string;
  categoryId: string; sourceType: "upload" | "external"; kind: "image" | "video";
  mediaId: string | null; externalUrl: string; featured: boolean; status: string; sortOrder: number;
}

export function GalleryManager({ items, categories, media }: { items: GalleryItem[]; categories: GalleryCategory[]; media: AdminMediaRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<GalleryItem | null>(null);

  const EMPTY: Draft = {
    title: "", description: "", caption: "", altText: "", categoryId: categories[0]?.id ?? "",
    sourceType: "upload", kind: "image", mediaId: null, externalUrl: "", featured: false, status: "draft", sortOrder: items.length,
  };
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => ({ ...d, [k]: v }));

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((i) => {
      const inStatus = statusFilter === "all" || i.status === statusFilter;
      const inQuery = !q || `${i.title} ${i.caption} ${i.altText}`.toLowerCase().includes(q);
      return inStatus && inQuery;
    });
  }, [items, query, statusFilter]);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done: string) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return toast(res.error ?? "Something went wrong.", "error");
      toast(done);
      router.refresh();
    });

  const openNew = () => { setDraft(EMPTY); setEditing("new"); };
  const openEdit = (item: GalleryItem) => {
    setDraft({
      title: item.title, description: item.description, caption: item.caption, altText: item.altText,
      categoryId: item.categoryId ?? "", sourceType: item.sourceType, kind: item.kind,
      mediaId: item.mediaId ?? null, externalUrl: item.externalUrl ?? "", featured: item.featured,
      status: item.status, sortOrder: item.sortOrder,
    });
    setEditing(item.id);
  };

  const payload = () => ({
    title: draft.title, description: draft.description, caption: draft.caption, altText: draft.altText,
    categoryId: draft.categoryId || null, sourceType: draft.sourceType, kind: draft.kind,
    mediaId: draft.mediaId, externalUrl: draft.externalUrl, featured: draft.featured,
    status: draft.status, sortOrder: Number(draft.sortOrder) || 0,
  });

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search gallery items</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search gallery…" className="h-11 w-full rounded-full border border-ink/15 bg-surface pr-4 pl-11 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none" />
        </label>
        <label className="relative sm:w-48">
          <span className="sr-only">Filter by status</span>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-11 w-full appearance-none rounded-full border border-ink/15 bg-surface px-4 pr-10 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none">
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
        </label>
        <AdminButton onClick={openNew}><Plus className="h-4 w-4" aria-hidden /> New Item</AdminButton>
      </div>

      {editing && (
        <section className="mt-6 rounded-[var(--radius-card)] border border-gold/50 bg-surface p-6 shadow-lift sm:p-8" aria-label="Gallery item editor">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold text-ink">{editing === "new" ? "New gallery item" : "Edit gallery item"}</h2>
            <button type="button" onClick={() => setEditing(null)} aria-label="Close editor" className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink-soft hover:border-gold">
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <AdminField label="Title *">
              <input value={draft.title} onChange={(e) => set("title", e.target.value)} className={adminInputClass} placeholder="e.g. Golden hour portrait" />
            </AdminField>
            <AdminField label="Category">
              <select value={draft.categoryId} onChange={(e) => set("categoryId", e.target.value)} className={cn(adminInputClass, "appearance-none")} aria-label="Gallery category">
                <option value="">Uncategorized</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </AdminField>
            <AdminField label="Caption">
              <input value={draft.caption} onChange={(e) => set("caption", e.target.value)} className={adminInputClass} placeholder="Short visible caption" />
            </AdminField>
            <AdminField label="Alt text (accessibility)">
              <input value={draft.altText} onChange={(e) => set("altText", e.target.value)} className={adminInputClass} placeholder="Describe the media for screen readers" />
            </AdminField>
            <div className="md:col-span-2">
              <AdminField label="Description">
                <textarea rows={3} value={draft.description} onChange={(e) => set("description", e.target.value)} className={adminTextareaClass} placeholder="Longer context shown in the viewer…" />
              </AdminField>
            </div>
            <AdminField label="Source">
              <div className="flex gap-2" role="radiogroup" aria-label="Media source">
                {(["upload", "external"] as const).map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={draft.sourceType === s} onClick={() => set("sourceType", s)} className={cn("h-11 flex-1 rounded-xl border font-cinzel text-[11px] font-bold tracking-[0.14em] uppercase transition-all", draft.sourceType === s ? "border-abyss bg-abyss text-ivory" : "border-ink/20 text-ink-soft hover:border-gold")}>
                    {s === "upload" ? "Uploaded media" : "External URL"}
                  </button>
                ))}
              </div>
            </AdminField>
            <AdminField label="Kind">
              <div className="flex gap-2" role="radiogroup" aria-label="Media kind">
                {(["image", "video"] as const).map((s) => (
                  <button key={s} type="button" role="radio" aria-checked={draft.kind === s} onClick={() => set("kind", s)} className={cn("h-11 flex-1 rounded-xl border font-cinzel text-[11px] font-bold tracking-[0.14em] uppercase capitalize transition-all", draft.kind === s ? "border-abyss bg-abyss text-ivory" : "border-ink/20 text-ink-soft hover:border-gold")}>
                    {s}
                  </button>
                ))}
              </div>
            </AdminField>
          </div>
          <div className="mt-5">
            {draft.sourceType === "upload" ? (
              <AdminField label="Media from library" hint="Publish the media itself (Media Library) before publishing this item.">
                <MediaPicker media={media} value={draft.mediaId} onChange={(id) => set("mediaId", id)} kindFilter={draft.kind} />
              </AdminField>
            ) : (
              <AdminField label="External media URL *" hint="Use for large videos hosted elsewhere (e.g. your video provider).">
                <input value={draft.externalUrl} onChange={(e) => set("externalUrl", e.target.value)} className={adminInputClass} placeholder="https://…mp4 or embeddable file URL" inputMode="url" />
              </AdminField>
            )}
          </div>
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <AdminField label="Sort order">
              <input type="number" min={0} value={draft.sortOrder} onChange={(e) => set("sortOrder", Number(e.target.value))} className={adminInputClass} />
            </AdminField>
            <label className="flex items-end gap-2.5 pb-1 text-sm font-medium text-ink">
              <input type="checkbox" checked={draft.featured} onChange={(e) => set("featured", e.target.checked)} className="h-5 w-5 accent-[#9f1239]" /> Featured
            </label>
            <AdminField label="Status">
              <select value={draft.status} onChange={(e) => set("status", e.target.value)} className={cn(adminInputClass, "appearance-none")} aria-label="Item status">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </AdminField>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 border-t border-line pt-5">
            <AdminButton
              loading={pending}
              onClick={() => run(async () => {
                const res = await saveGalleryItem(editing === "new" ? null : editing, payload());
                if (res.ok) setEditing(null);
                return res;
              }, "Gallery item saved.")}
            >
              {editing === "new" ? "Create Item" : "Save Item"}
            </AdminButton>
            <AdminButton variant="outline" onClick={() => setEditing(null)}>Cancel</AdminButton>
          </div>
        </section>
      )}

      {visible.length === 0 ? (
        <div className="mt-6">
          <AdminEmpty title={items.length === 0 ? "No gallery items yet" : "Nothing matches"} detail={items.length === 0 ? "Upload media in the Media Library, then create a gallery item here — or link an external video." : "Try a different search or status filter."} />
        </div>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-lift">
              <div className="relative aspect-[16/10] bg-abyss">
                {item.kind === "video" ? (
                  <video src={item.url || undefined} preload="metadata" muted playsInline className="h-full w-full object-cover" aria-label={item.altText || item.title} />
                ) : item.url ? (
                  // eslint-disable-next-line @next/next/no-img-element -- storage previews
                  <img src={item.url} alt={item.altText} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center px-4 text-center text-xs text-ivory/70">Private draft media — publish it in the Media Library</span>
                )}
                <span className="absolute top-2.5 left-2.5"><StatusBadge status={item.status} /></span>
                {item.featured && (
                  <span className="absolute top-2.5 right-2.5 flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 font-cinzel text-[9px] font-bold tracking-[0.14em] text-[#241a05] uppercase">
                    <Star className="h-3 w-3" aria-hidden /> Featured
                  </span>
                )}
              </div>
              <div className="p-4.5">
                <p className="truncate font-display text-[16px] font-bold text-ink">{item.title}</p>
                <p className="mt-0.5 truncate text-xs text-ink-faint">
                  {item.categoryLabel ?? "Uncategorized"} · {item.sourceType === "external" ? <span className="inline-flex items-center gap-1"><Link2 className="h-3 w-3" aria-hidden /> External</span> : "Uploaded"} · #{item.sortOrder}
                </p>
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => openEdit(item)} className="rounded-full border border-ink/20 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-gold">Edit</button>
                  {item.status !== "published" ? (
                    <button type="button" disabled={pending} onClick={() => run(() => setGalleryItemStatus(item.id, "published"), "Published — live on /gallery.")} className="inline-flex items-center gap-1.5 rounded-full bg-abyss px-3.5 py-1.5 text-xs font-semibold text-ivory transition-opacity disabled:opacity-50">
                      <Eye className="h-3.5 w-3.5" aria-hidden /> Publish
                    </button>
                  ) : (
                    <button type="button" disabled={pending} onClick={() => run(() => setGalleryItemStatus(item.id, "draft"), "Unpublished — hidden from /gallery.")} className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-gold disabled:opacity-50">
                      <EyeOff className="h-3.5 w-3.5" aria-hidden /> Unpublish
                    </button>
                  )}
                  <button type="button" onClick={() => setConfirmDelete(item)} aria-label={`Delete ${item.title}`} className="ml-auto flex h-8 w-8 items-center justify-center rounded-full border border-crimson/30 text-crimson transition-colors hover:bg-crimson/5">
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title={`Delete “${confirmDelete?.title}”?`}
        body="The gallery item will be removed from the public gallery. The underlying media file stays in your Media Library unless you delete it there too."
        confirmLabel="Delete item"
        busy={pending}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => { if (confirmDelete) void run(() => deleteGalleryItem(confirmDelete.id), "Gallery item deleted."); setConfirmDelete(null); }}
      />
    </div>
  );
}
