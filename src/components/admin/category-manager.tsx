"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import type { PortfolioCategory } from "@/lib/types";
import { reorderRows } from "@/lib/admin/actions";
import { AdminButton, AdminField, AdminEmpty, ConfirmDialog, adminInputClass, adminTextareaClass } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { cn } from "@/lib/utils";

interface CategoryManagerProps {
  title: string;
  description: string;
  items: PortfolioCategory[];
  table: "portfolio_categories" | "gallery_categories" | "blog_categories";
  entityType: string;
  save: (id: string | null, input: { name: string; slug: string; description: string; isActive: boolean }) => Promise<{ ok: boolean; error?: string }>;
  remove: (id: string) => Promise<{ ok: boolean; error?: string }>;
  /** Public route where this category will appear once active. */
  publicPath: string;
}

/** CRUD + reorder + activate/deactivate for any category table (§5 pattern). */
export function CategoryManager({ title, description, items, table, entityType, save, remove, publicPath }: CategoryManagerProps) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [drafts, setDrafts] = useState<Record<string, { name: string; slug: string; description: string; isActive: boolean }>>({});
  const [newCat, setNewCat] = useState({ name: "", slug: "", description: "" });
  const [confirmDelete, setConfirmDelete] = useState<PortfolioCategory | null>(null);

  const local = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  const getDraft = (c: PortfolioCategory) =>
    drafts[c.id] ?? { name: c.name, slug: c.slug, description: c.description, isActive: c.isActive };
  const setDraft = (id: string, patch: Partial<{ name: string; slug: string; description: string; isActive: boolean }>) =>
    setDrafts((d) => {
      const base = d[id] ?? (() => { const c = local.find((x) => x.id === id)!; return { name: c.name, slug: c.slug, description: c.description, isActive: c.isActive }; })();
      return { ...d, [id]: { ...base, ...patch } };
    });

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done: string) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return toast(res.error ?? "Something went wrong.", "error");
      toast(done);
      router.refresh();
    });

  const move = (index: number, dir: -1 | 1) => {
    const next = [...local];
    const target = index + dir;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    void run(() => reorderRows(table, next.map((c) => c.id), entityType), "Order updated.");
  };

  return (
    <div>
      <div className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-7">
        <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-ink">
          <Plus className="h-5 w-5 text-gold" aria-hidden /> New {title.toLowerCase()}
        </h2>
        <p className="mt-1.5 text-sm text-ink-soft">{description}</p>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <AdminField label="Name *">
            <input value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} placeholder="e.g. Brand Films" className={adminInputClass} aria-label="New category name" />
          </AdminField>
          <AdminField label="Slug" hint="Leave blank to generate from the name.">
            <input value={newCat.slug} onChange={(e) => setNewCat({ ...newCat, slug: e.target.value })} placeholder="brand-films" className={adminInputClass} aria-label="New category slug" />
          </AdminField>
          <AdminField label="Description">
            <input value={newCat.description} onChange={(e) => setNewCat({ ...newCat, description: e.target.value })} placeholder="Optional" className={adminInputClass} aria-label="New category description" />
          </AdminField>
        </div>
        <div className="mt-5">
          <AdminButton
            loading={pending}
            disabled={newCat.name.trim().length < 2}
            onClick={() =>
              run(async () => {
                const res = await save(null, { ...newCat, isActive: true });
                if (res.ok) setNewCat({ name: "", slug: "", description: "" });
                return res;
              }, `Category created — it now appears on ${publicPath}.`)
            }
          >
            Create Category
          </AdminButton>
        </div>
      </div>

      {local.length === 0 ? (
        <div className="mt-6">
          <AdminEmpty title={`No ${title.toLowerCase()} yet`} detail="Create your first category above — it becomes available across the admin and the public website immediately." />
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {local.map((cat, i) => {
            const d = getDraft(cat);
            const dirty = JSON.stringify(d) !== JSON.stringify({ name: cat.name, slug: cat.slug, description: cat.description, isActive: cat.isActive });
            return (
              <li key={cat.id} className="rounded-[var(--radius-card)] border border-line bg-surface p-5.5 shadow-lift sm:p-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-mono text-xs text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-lg font-bold text-ink">{cat.name}</span>
                  <code className="rounded-full bg-ink/5 px-2.5 py-1 font-mono text-[11px] text-ink-soft">{cat.slug}</code>
                  <span className={cn("rounded-full border px-2.5 py-1 font-cinzel text-[9px] font-bold tracking-[0.16em] uppercase", cat.isActive ? "border-emerald-600/25 bg-emerald-600/10 text-emerald-700" : "border-ink/15 bg-ink/5 text-ink-faint")}>
                    {cat.isActive ? "Active" : "Hidden"}
                  </span>
                  <span className="ml-auto flex items-center gap-1.5">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || pending} aria-label={`Move ${cat.name} up`} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink-soft transition-colors hover:border-gold disabled:opacity-35">
                      <ArrowUp className="h-4 w-4" aria-hidden />
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === local.length - 1 || pending} aria-label={`Move ${cat.name} down`} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink-soft transition-colors hover:border-gold disabled:opacity-35">
                      <ArrowDown className="h-4 w-4" aria-hidden />
                    </button>
                    <button type="button" onClick={() => setConfirmDelete(cat)} aria-label={`Delete ${cat.name}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-crimson/30 text-crimson transition-colors hover:bg-crimson/5">
                      <Trash2 className="h-4 w-4" aria-hidden />
                    </button>
                  </span>
                </div>
                <div className="mt-4 grid gap-4 md:grid-cols-3">
                  <AdminField label="Name">
                    <input value={d.name} onChange={(e) => setDraft(cat.id, { name: e.target.value })} className={adminInputClass} aria-label={`Name for ${cat.name}`} />
                  </AdminField>
                  <AdminField label="Slug">
                    <input value={d.slug} onChange={(e) => setDraft(cat.id, { slug: e.target.value })} className={adminInputClass} aria-label={`Slug for ${cat.name}`} />
                  </AdminField>
                  <label className="flex items-end gap-2.5 pb-1 text-sm font-medium text-ink">
                    <input
                      type="checkbox"
                      checked={d.isActive}
                      onChange={(e) => setDraft(cat.id, { isActive: e.target.checked })}
                      className="h-5 w-5 accent-[#9f1239]"
                    />
                    Active on public site
                  </label>
                </div>
                <div className="mt-4">
                  <AdminField label="Description">
                    <textarea rows={2} value={d.description} onChange={(e) => setDraft(cat.id, { description: e.target.value })} className={adminTextareaClass} aria-label={`Description for ${cat.name}`} />
                  </AdminField>
                </div>
                <div className="mt-4 flex justify-end">
                  <AdminButton variant="dark" loading={pending} disabled={!dirty} onClick={() => run(() => save(cat.id, getDraft(cat)), "Category saved.")}>
                    Save Changes
                  </AdminButton>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title={`Delete “${confirmDelete?.name}”?`}
        body="Deletion is blocked while published content uses this category — reassign or archive that content first. Draft-only categories delete safely."
        confirmLabel="Delete category"
        busy={pending}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) void run(() => remove(confirmDelete.id), "Category deleted.");
          setConfirmDelete(null);
        }}
      />
    </div>
  );
}
