"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AlertTriangle, Loader2, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- form primitives (admin forms share the public surface language) ---------- */

export const adminInputClass =
  "h-11 w-full rounded-xl border border-white/60 bg-white/70 px-3.5 text-[15px] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-sm placeholder:text-ink-faint transition-all focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none disabled:opacity-60";

export const adminTextareaClass =
  "w-full rounded-xl border border-white/60 bg-white/70 px-3.5 py-3 text-[15px] leading-relaxed text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-sm placeholder:text-ink-faint transition-all focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none disabled:opacity-60";

export function AdminField({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block font-mono text-[11px] font-medium tracking-[0.16em] text-ink uppercase">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-ink-faint">{hint}</span>}
    </label>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    published: "bg-emerald-600/12 text-emerald-700 border-emerald-600/25",
    draft: "bg-amber-500/12 text-amber-700 border-amber-500/25",
    archived: "bg-ink/8 text-ink-faint border-ink/15",
    new: "bg-crimson/10 text-crimson border-crimson/25",
    contacted: "bg-electric/10 text-electric border-electric/25",
    qualified: "bg-royal/10 text-royal border-royal/25",
    won: "bg-emerald-600/12 text-emerald-700 border-emerald-600/25",
    lost: "bg-ink/8 text-ink-faint border-ink/15",
  };
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 font-mono text-[9px] font-medium tracking-[0.16em] uppercase", styles[status] ?? styles.archived)}>
      {status}
    </span>
  );
}

export function AdminEmpty({ title, detail }: { title: string; detail: string }) {
  return (
    <div className="glass-frosted rounded-[var(--radius-card)] px-6 py-14 text-center">
      <h3 className="font-display text-lg font-bold text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{detail}</p>
    </div>
  );
}

export function PageTitle({ eyebrow, title, detail }: { eyebrow: string; title: string; detail?: string }) {
  return (
    <div className="mb-8">
      <p className="flex items-center gap-3 font-mono text-[11px] font-medium tracking-[0.28em] text-gold uppercase">
        <span aria-hidden className="h-px w-8 bg-gradient-to-r from-transparent via-gold/70" /> {eyebrow}
      </p>
      <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[-0.015em] text-ink sm:text-4xl">{title}</h1>
      {detail && <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-ink-soft">{detail}</p>}
    </div>
  );
}

/* ---------- buttons ---------- */

export function AdminButton({
  children,
  onClick,
  variant = "primary",
  disabled,
  loading,
  className,
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "dark" | "outline" | "danger" | "ghost";
  disabled?: boolean;
  loading?: boolean;
  className?: string;
  type?: "button" | "submit";
}) {
  const styles: Record<string, string> = {
    primary: "bg-gradient-to-r from-[#8a5f14] via-gold-bright to-[#8a5f14] text-[#241a05] shadow-[0_14px_35px_-12px_rgba(184,134,43,0.6),inset_0_1px_0_rgba(255,255,255,0.5)] hover:-translate-y-0.5",
    dark: "bg-abyss text-ivory hover:-translate-y-0.5",
    outline: "glass-frosted text-ink hover:border-gold/60",
    danger: "bg-crimson text-white hover:-translate-y-0.5",
    ghost: "text-ink-soft hover:text-ink hover:bg-ink/5",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        "inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 font-mono text-[11px] font-medium tracking-[0.14em] uppercase transition-all duration-300 disabled:pointer-events-none disabled:opacity-55",
        styles[variant],
        className,
      )}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}

/* ---------- confirmation dialog ---------- */

export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Delete",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-abyss/70 p-4 backdrop-blur-sm" role="alertdialog" aria-modal="true" aria-label={title}>
      <div className="glass-frosted w-full max-w-md rounded-[1.6rem] p-7 shadow-glass-dark">
        <div className="flex items-start justify-between gap-4">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-crimson/10 text-crimson">
            <AlertTriangle className="h-5 w-5" aria-hidden />
          </span>
          <button type="button" onClick={onCancel} aria-label="Cancel" className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink-soft hover:border-gold" autoFocus>
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
        <h2 className="mt-4 font-display text-xl font-bold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">{body}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <AdminButton variant="outline" onClick={onCancel} disabled={busy}>Cancel</AdminButton>
          <AdminButton variant="danger" onClick={onConfirm} loading={busy}>{confirmLabel}</AdminButton>
        </div>
      </div>
    </div>
  );
}

/* ---------- unsaved-changes guard hook ---------- */

/** Warns before leaving the tab with unsaved input (used by long forms). */
export function useUnsavedGuard(dirty: boolean) {
  const [armed] = useState(dirty);
  useEffect(() => {
    if (!armed && !dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty, armed]);
}
