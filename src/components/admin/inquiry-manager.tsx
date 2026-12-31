"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Mail, Phone, Search, Trash2 } from "lucide-react";
import type { Inquiry, InquiryStatus } from "@/lib/types";
import { deleteInquiry, updateInquiryNotes, updateInquiryStatus } from "@/lib/admin/actions";
import { AdminButton, AdminEmpty, ConfirmDialog, StatusBadge } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";
import { cn } from "@/lib/utils";

const STATUSES: { value: InquiryStatus | "all"; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "qualified", label: "Qualified" },
  { value: "won", label: "Won" },
  { value: "lost", label: "Lost" },
];

export function InquiryManager({ initial }: { initial: Inquiry[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<InquiryStatus | "all">("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState<Inquiry | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return initial.filter((i) => {
      const inStatus = status === "all" || i.status === status;
      const inQuery = !q || `${i.fullName} ${i.email} ${i.phone} ${i.businessName} ${i.service}`.toLowerCase().includes(q);
      return inStatus && inQuery;
    });
  }, [initial, query, status]);

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done: string) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return toast(res.error ?? "Something went wrong.", "error");
      toast(done);
      router.refresh();
    });
  const runStatus = (id: string, s: InquiryStatus) => run(() => updateInquiryStatus(id, s), "Enquiry status updated.");
  const runNotes = (id: string) =>
    run(() => updateInquiryNotes(id, notesDraft[id] ?? ""), "Notes saved.");
  const runDelete = (id: string) => run(() => deleteInquiry(id), "Enquiry deleted.");

  if (initial.length === 0) {
    return <AdminEmpty title="No enquiries yet" detail="When visitors submit the contact form, their enquiries appear here instantly. Share the site to start the inbox." />;
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search enquiries</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, phone, business, service…"
            className="h-11 w-full rounded-full border border-ink/15 bg-surface pr-4 pl-11 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none"
          />
        </label>
        <label className="relative sm:w-52">
          <span className="sr-only">Filter by status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as InquiryStatus | "all")}
            className="h-11 w-full appearance-none rounded-full border border-ink/15 bg-surface px-4 pr-10 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none"
          >
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
        </label>
      </div>

      <p className="mt-4 font-mono text-xs tracking-[0.16em] text-ink-faint uppercase" aria-live="polite">
        {visible.length} of {initial.length} enquiries
      </p>

      {visible.length === 0 ? (
        <p className="mt-6 text-center text-sm text-ink-soft" role="status">No enquiries match those filters.</p>
      ) : (
        <ul className="mt-5 space-y-3.5">
          {visible.map((inq) => {
            const open = expanded === inq.id;
            return (
              <li key={inq.id} className={cn("rounded-[var(--radius-card)] border bg-surface shadow-lift transition-colors", open ? "border-gold/60" : "border-line")}>
                <button
                  type="button"
                  onClick={() => setExpanded(open ? null : inq.id)}
                  aria-expanded={open}
                  className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4.5 text-left sm:px-6"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-[17px] font-bold text-ink">
                      {inq.fullName}
                      {inq.businessName && <span className="font-sans text-sm font-medium text-ink-faint"> · {inq.businessName}</span>}
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] text-ink-soft">
                      {inq.service} — {inq.budgetRange}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] tracking-wide text-ink-faint">
                    {new Date(inq.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                  <StatusBadge status={inq.status} />
                  <ChevronDown className={cn("h-5 w-5 text-ink-faint transition-transform duration-300", open && "rotate-180")} aria-hidden />
                </button>

                {open && (
                  <div className="border-t border-line px-5 py-5 sm:px-6">
                    <div className="grid gap-6 md:grid-cols-2">
                      <div className="space-y-4">
                        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                          <dt className="font-cinzel text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase pt-0.5">Email</dt>
                          <dd>
                            <a href={`mailto:${inq.email}`} className="inline-flex items-center gap-1.5 font-medium text-ink hover:text-crimson">
                              <Mail className="h-4 w-4" aria-hidden /> {inq.email}
                            </a>
                          </dd>
                          <dt className="font-cinzel text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase pt-0.5">Phone</dt>
                          <dd>
                            <a href={`tel:${inq.phone.replace(/[^+\d]/g, "")}`} className="inline-flex items-center gap-1.5 font-medium text-ink hover:text-crimson">
                              <Phone className="h-4 w-4" aria-hidden /> {inq.phone}
                            </a>
                          </dd>
                          <dt className="font-cinzel text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase pt-0.5">Preferred</dt>
                          <dd className="capitalize text-ink-soft">{inq.preferredContact}</dd>
                          <dt className="font-cinzel text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase pt-0.5">Received</dt>
                          <dd className="text-ink-soft">
                            {new Date(inq.createdAt).toLocaleString("en-IN")} · Ref LUNA-{inq.id.slice(0, 8).toUpperCase()}
                          </dd>
                        </dl>
                        <div className="flex flex-wrap gap-2">
                          <a href={`https://wa.me/${inq.phone.replace(/[^+\d]/g, "").replace(/^\+/, "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-full border border-emerald-600/30 px-4 text-[11px] font-bold tracking-[0.14em] text-emerald-700 uppercase transition-colors hover:bg-emerald-600/8">
                            <WhatsAppIcon className="h-4 w-4" /> WhatsApp
                          </a>
                          <a href={`mailto:${inq.email}?subject=${encodeURIComponent(`Re: your Managed By Luna enquiry — ${inq.service}`)}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-ink/20 px-4 text-[11px] font-bold tracking-[0.14em] text-ink uppercase transition-colors hover:border-gold">
                            <Mail className="h-4 w-4" aria-hidden /> Email reply
                          </a>
                        </div>
                        <div>
                          <p className="font-cinzel text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase">Project description</p>
                          <p className="mt-2 rounded-2xl bg-ivory px-4 py-3.5 text-sm leading-relaxed text-ink-soft">{inq.description}</p>
                        </div>
                      </div>
                      <div className="space-y-5">
                        <div>
                          <p className="mb-2 font-cinzel text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase">Status</p>
                          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Change enquiry status">
                            {STATUSES.filter((s) => s.value !== "all").map((s) => (
                              <button
                                key={s.value}
                                type="button"
                                disabled={pending || inq.status === s.value}
                                onClick={() => runStatus(inq.id, s.value as InquiryStatus)}
                                className={cn(
                                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize transition-all disabled:opacity-50",
                                  inq.status === s.value
                                    ? "border-abyss bg-abyss text-ivory"
                                    : "border-ink/15 text-ink-soft hover:border-gold",
                                )}
                              >
                                {s.label}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div>
                          <label htmlFor={`notes-${inq.id}`} className="mb-2 block font-cinzel text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase">
                            Internal notes (never shown publicly)
                          </label>
                          <textarea
                            id={`notes-${inq.id}`}
                            rows={4}
                            defaultValue={inq.adminNotes}
                            onChange={(e) => setNotesDraft((d) => ({ ...d, [inq.id]: e.target.value }))}
                            placeholder="Call outcomes, follow-up dates, context…"
                            className="w-full rounded-xl border border-ink/15 bg-surface px-3.5 py-3 text-sm leading-relaxed focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none"
                          />
                          <div className="mt-2.5 flex items-center justify-between">
                            <AdminButton variant="outline" loading={pending} onClick={() => runNotes(inq.id)}>Save notes</AdminButton>
                            <button
                              type="button"
                              onClick={() => setConfirmDelete(inq)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson hover:underline"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden /> Delete enquiry
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        title="Delete this enquiry?"
        body={`“${confirmDelete?.fullName}” and their enquiry will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete enquiry"
        busy={pending}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) runDelete(confirmDelete.id);
          setConfirmDelete(null);
        }}
      />
    </div>
  );
}
