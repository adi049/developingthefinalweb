"use client";

import { useMemo, useState } from "react";
import { Check, Search } from "lucide-react";
import type { AdminMediaRow } from "@/lib/admin/queries";
import { cn } from "@/lib/utils";

/**
 * Media picker: choose an existing media_assets row (used for project covers,
 * blog covers, team photos, gallery attachments). Shows a local preview only
 * for already-published public media; drafts show a neutral tile because
 * private objects are not publicly readable.
 */
export function MediaPicker({
  media,
  value,
  onChange,
  kindFilter,
}: {
  media: AdminMediaRow[];
  value: string | null;
  onChange: (id: string | null) => void;
  kindFilter?: "image" | "video";
}) {
  const [query, setQuery] = useState("");
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return media.filter(
      (m) =>
        (!kindFilter || m.kind === kindFilter) &&
        (!q || `${m.title} ${m.altText} ${m.mimeType}`.toLowerCase().includes(q)),
    );
  }, [media, query, kindFilter]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2.5">
        <label className="relative min-w-52 flex-1">
          <span className="sr-only">Search media</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the media library…"
            className="h-10 w-full rounded-full border border-ink/15 bg-surface pr-4 pl-10 text-sm focus:border-gold focus:ring-2 focus:ring-gold/25 focus:outline-none"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="rounded-full border border-crimson/40 px-4 py-2 font-cinzel text-[10px] font-bold tracking-[0.16em] text-crimson uppercase transition-colors hover:bg-crimson/5"
          >
            Remove selection
          </button>
        )}
      </div>
      {visible.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-ink/20 px-5 py-8 text-center text-sm text-ink-soft">
          No matching media yet. Upload files in the Media Library first.
        </p>
      ) : (
        <ul className="mt-4 grid max-h-80 grid-cols-3 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-4" role="listbox" aria-label="Media library">
          {visible.map((m) => {
            const selected = value === m.id;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => onChange(selected ? null : m.id)}
                  className={cn(
                    "group relative block w-full overflow-hidden rounded-xl border-2 text-left transition-all duration-200",
                    selected ? "border-gold shadow-gold" : "border-transparent hover:border-gold/50",
                  )}
                >
                  <span className="relative block aspect-[4/3] bg-abyss">
                    {m.kind === "image" && m.publicUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- storage previews
                      <img src={m.publicUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center px-2 text-center font-mono text-[10px] leading-tight text-ivory/70">
                        {m.kind === "video" ? "VIDEO" : "PRIVATE DRAFT"}
                      </span>
                    )}
                    {selected && (
                      <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-gold text-[#241a05]">
                        <Check className="h-3.5 w-3.5" aria-hidden />
                      </span>
                    )}
                  </span>
                  <span className="block truncate bg-surface px-2.5 py-2 text-[11px] font-medium text-ink">{m.title}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
