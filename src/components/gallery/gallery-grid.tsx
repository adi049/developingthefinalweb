"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Play, SearchX, X } from "lucide-react";
import type { GalleryCategory, GalleryItem } from "@/lib/types";
import { cn, EASE_LUNA } from "@/lib/utils";

/**
 * Public gallery: category filters, responsive grid, accessible lightbox
 * (keyboard: Esc / arrows; focus returns to the opening control).
 */
export function GalleryGrid({ items, categories }: { items: GalleryItem[]; categories: GalleryCategory[] }) {
  const [filter, setFilter] = useState<string>("all");
  const [index, setIndex] = useState<number | null>(null);
  const [lastTriggerId, setLastTriggerId] = useState<string | null>(null);
  const reduce = useReducedMotion();

  const visible = useMemo(
    () => items.filter((i) => filter === "all" || i.categorySlug === filter),
    [items, filter],
  );
  const current = index !== null ? visible[index] : undefined;

  const open = (id: string) => {
    const i = visible.findIndex((v) => v.id === id);
    if (i >= 0) {
      setIndex(i);
      setLastTriggerId(`gallery-open-${id}`);
    }
  };

  const step = useCallback(
    (dir: 1 | -1) => setIndex((cur) => (cur === null ? cur : (cur + dir + visible.length) % visible.length)),
    [visible.length],
  );

  useEffect(() => {
    if (index === null) {
      if (lastTriggerId) document.getElementById(lastTriggerId)?.focus();
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIndex(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, lastTriggerId, step]);

  if (items.length === 0) {
    return (
      <div className="rounded-[var(--radius-card)] border border-dashed border-ink/20 bg-surface px-6 py-16 text-center">
        <SearchX className="mx-auto h-8 w-8 text-gold" aria-hidden />
        <h2 className="mt-4 font-display text-xl font-bold text-ink">The gallery is being curated</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
          Published photographs and films will appear here. Meanwhile, explore our client work and services.
        </p>
      </div>
    );
  }

  return (
    <div>
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery by category">
          {[{ slug: "all", name: "All Media" }, ...categories].map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setFilter(cat.slug)}
              aria-pressed={filter === cat.slug}
              className={cn(
                "rounded-full border px-4.5 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] uppercase transition-all duration-300",
                filter === cat.slug
                  ? "border-transparent bg-abyss text-ivory shadow-glass-dark"
                  : "border-ink/15 bg-surface text-ink-soft hover:border-gold hover:text-ink",
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      )}

      <motion.div layout={!reduce} className="mt-8 columns-2 gap-5 md:columns-3 [column-fill:_balance]">
        <AnimatePresence mode="popLayout">
          {visible.map((item) => (
            <motion.figure
              key={item.id}
              layout={!reduce}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.5, ease: EASE_LUNA }}
              className="glass-frosted group relative mb-5 break-inside-avoid overflow-hidden rounded-[var(--radius-card)] p-2 shadow-lift"
            >
              <button
                type="button"
                id={`gallery-open-${item.id}`}
                onClick={() => open(item.id)}
                className="block w-full cursor-zoom-in overflow-hidden rounded-[0.9rem]"
                aria-label={`Open ${item.title} — ${item.altText || item.caption || "gallery media"}`}
              >
                {item.kind === "video" ? (
                  <span className="relative block">
                    <video src={item.url} preload="metadata" muted playsInline className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                    <span className="absolute inset-0 flex items-center justify-center bg-abyss/30 transition-colors group-hover:bg-abyss/45">
                      <span className="glass-liquid flex h-14 w-14 items-center justify-center rounded-full text-ivory shadow-glass-dark transition-transform duration-300 group-hover:scale-110">
                        <Play className="ml-0.5 h-6 w-6" aria-hidden />
                      </span>
                    </span>
                  </span>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- storage-hosted media URLs are dynamic
                  <img
                    src={item.url}
                    alt={item.altText}
                    loading="lazy"
                    className="w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                )}
              </button>
              <figcaption className="flex items-center justify-between gap-3 px-3 pt-3 pb-2">
                <span className="min-w-0">
                  <span className="block truncate font-display text-[15px] font-bold text-ink">{item.title}</span>
                  {(item.caption || item.categoryLabel) && (
                    <span className="block truncate text-xs text-ink-faint">{item.caption || item.categoryLabel}</span>
                  )}
                </span>
                {item.featured && (
                  <span className="glass-frosted shrink-0 rounded-full px-2.5 py-1 font-mono text-[9px] font-medium tracking-[0.18em] text-[#7c5410] uppercase">
                    Featured
                  </span>
                )}
              </figcaption>
            </motion.figure>
          ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 && (
        <p className="mt-8 text-center text-sm text-ink-soft" role="status">
          Nothing published in this category yet.
        </p>
      )}

      <AnimatePresence>
        {current && index !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-abyss/92 p-4 backdrop-blur-md sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={`${current.title} — gallery viewer`}
            onClick={() => setIndex(null)}
          >
            <button
              type="button"
              onClick={() => setIndex(null)}
              aria-label="Close viewer"
              className="glass-dark absolute top-4 right-4 z-10 flex h-11 w-11 items-center justify-center rounded-full text-ivory transition-colors hover:border-gold-pale/60"
              autoFocus
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
            {visible.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); step(-1); }}
                  aria-label="Previous item"
                  className="glass-dark absolute top-1/2 left-3 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ivory sm:left-5"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); step(1); }}
                  aria-label="Next item"
                  className="glass-dark absolute top-1/2 right-3 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-ivory sm:right-5"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </>
            )}
            <motion.figure
              key={current.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35, ease: EASE_LUNA }}
              className="glass-crystal max-h-full w-full max-w-5xl overflow-hidden rounded-[1.4rem] p-2 shadow-glass-dark"
              onClick={(e) => e.stopPropagation()}
            >
              {current.kind === "video" ? (
                <video src={current.url} controls autoPlay playsInline className="max-h-[76svh] w-full bg-black object-contain" aria-label={current.altText || current.title} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element -- storage-hosted media URLs are dynamic
                <img src={current.url} alt={current.altText} className="max-h-[76svh] w-full object-contain bg-abyss" />
              )}
              <figcaption className="px-4 pt-4 pb-2 text-ivory">
                <p className="font-display text-lg font-extrabold tracking-[-0.01em] text-ivory">{current.title}</p>
                {(current.caption || current.description) && (
                  <p className="mt-1 text-sm text-ivory/75">{current.caption || current.description}</p>
                )}
                <p className="mt-2 font-mono text-[11px] tracking-[0.16em] text-gold-pale/80 uppercase" aria-live="polite">
                  {index + 1} of {visible.length}
                  {current.categoryLabel ? ` · ${current.categoryLabel}` : ""}
                </p>
              </figcaption>
            </motion.figure>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
