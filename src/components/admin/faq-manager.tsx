"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { deleteFaq, reorderRows, saveFaq } from "@/lib/admin/actions";
import { AdminButton, AdminField, AdminEmpty, ConfirmDialog, adminTextareaClass } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { cn } from "@/lib/utils";

interface FaqRow { id: string; question: string; answer: string; sortOrder: number; isActive: boolean; }

export function FaqManager({ initial }: { initial: FaqRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [drafts, setDrafts] = useState<Record<string, { question: string; answer: string; isActive: boolean }>>({});
  const [newFaq, setNewFaq] = useState({ question: "", answer: "" });
  const [confirmDelete, setConfirmDelete] = useState<FaqRow | null>(null);

  const items = [...initial].sort((a, b) => a.sortOrder - b.sortOrder);
  const get = (f: FaqRow) => drafts[f.id] ?? { question: f.question, answer: f.answer, isActive: f.isActive };
  const setDraft = (id: string, patch: Partial<{ question: string; answer: string; isActive: boolean }>) =>
    setDrafts((d) => {
      const f = items.find((x) => x.id === id)!;
      const base = d[id] ?? { question: f.question, answer: f.answer, isActive: f.isActive };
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
    const next = [...items];
    const t = index + dir;
    if (t < 0 || t >= next.length) return;
    [next[index], next[t]] = [next[t], next[index]];
    void run(() => reorderRows("faqs", next.map((f) => f.id), "faq"), "Order updated.");
  };

  return (
    <div>
      <section className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-7" aria-label="Add FAQ">
        <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-ink">
          <Plus className="h-5 w-5 text-gold" aria-hidden /> New question
        </h2>
        <div className="mt-5 grid gap-4">
          <AdminField label="Question *">
            <input value={newFaq.question} onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })} placeholder="What would a visitor ask first?" className="h-11 w-full rounded-xl border border-ink/15 bg-surface px-3.5 text-[15px] focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none" />
          </AdminField>
          <AdminField label="Answer *">
            <textarea rows={4} value={newFaq.answer} onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })} className={adminTextareaClass} placeholder="Straight, honest answer…" />
          </AdminField>
        </div>
        <div className="mt-5">
          <AdminButton
            loading={pending}
            disabled={newFaq.question.trim().length < 5 || newFaq.answer.trim().length < 10}
            onClick={() => run(async () => {
              const res = await saveFaq(null, { ...newFaq, isActive: true });
              if (res.ok) setNewFaq({ question: "", answer: "" });
              return res;
            }, "FAQ added — live on the homepage.")}
          >
            Add FAQ
          </AdminButton>
        </div>
      </section>

      {items.length === 0 ? (
        <div className="mt-6"><AdminEmpty title="No FAQs yet" detail="Add the first question above. Active FAQs appear in the homepage accordion." /></div>
      ) : (
        <ul className="mt-6 space-y-4">
          {items.map((faq, i) => {
            const d = get(faq);
            const dirty = JSON.stringify(d) !== JSON.stringify({ question: faq.question, answer: faq.answer, isActive: faq.isActive });
            return (
              <li key={faq.id} className="rounded-[var(--radius-card)] border border-line bg-surface p-5.5 shadow-lift sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                  <span className={cn("rounded-full border px-2.5 py-1 font-cinzel text-[9px] font-bold tracking-[0.16em] uppercase", faq.isActive ? "border-emerald-600/25 bg-emerald-600/10 text-emerald-700" : "border-ink/15 bg-ink/5 text-ink-faint")}>
                    {faq.isActive ? "Visible" : "Hidden"}
                  </span>
                  <span className="ml-auto flex gap-1.5">
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0 || pending} aria-label={`Move question ${i + 1} up`} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink-soft hover:border-gold disabled:opacity-35"><ArrowUp className="h-4 w-4" aria-hidden /></button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1 || pending} aria-label={`Move question ${i + 1} down`} className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink-soft hover:border-gold disabled:opacity-35"><ArrowDown className="h-4 w-4" aria-hidden /></button>
                    <button type="button" onClick={() => setConfirmDelete(faq)} aria-label={`Delete question ${i + 1}`} className="flex h-9 w-9 items-center justify-center rounded-full border border-crimson/30 text-crimson hover:bg-crimson/5"><Trash2 className="h-4 w-4" aria-hidden /></button>
                  </span>
                </div>
                <div className="mt-4 grid gap-4">
                  <AdminField label="Question">
                    <input value={d.question} onChange={(e) => setDraft(faq.id, { question: e.target.value })} className="h-11 w-full rounded-xl border border-ink/15 bg-surface px-3.5 text-[15px] focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none" />
                  </AdminField>
                  <AdminField label="Answer">
                    <textarea rows={4} value={d.answer} onChange={(e) => setDraft(faq.id, { answer: e.target.value })} className={adminTextareaClass} />
                  </AdminField>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="flex items-center gap-2.5 text-sm font-medium text-ink">
                      <input type="checkbox" checked={d.isActive} onChange={(e) => setDraft(faq.id, { isActive: e.target.checked })} className="h-5 w-5 accent-[#9f1239]" />
                      Visible on public site
                    </label>
                    <AdminButton variant="dark" loading={pending} disabled={!dirty} onClick={() => run(() => saveFaq(faq.id, get(faq)), "FAQ saved.")}>Save</AdminButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete this FAQ?"
        body={`“${confirmDelete?.question}” will be removed from the website permanently.`}
        confirmLabel="Delete FAQ"
        busy={pending}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => { if (confirmDelete) void run(() => deleteFaq(confirmDelete.id), "FAQ deleted."); setConfirmDelete(null); }}
      />
    </div>
  );
}
