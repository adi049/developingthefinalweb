"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import type { FaqItem } from "@/lib/types";
import { cn, EASE_LUNA } from "@/lib/utils";

/**
 * Accessible glass accordion — each row is a frosted panel that becomes
 * crystal-lit when open. Button + aria-expanded/controls, keyboard friendly.
 */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reduce = useReducedMotion();
  const baseId = useId();

  return (
    <div className="space-y-3">
      {items.map((item, i) => {
        const open = openIndex === i;
        const panelId = `${baseId}-panel-${i}`;
        const buttonId = `${baseId}-button-${i}`;
        return (
          <div
            key={item.question}
            className={cn(
              "glass-frosted overflow-hidden rounded-[1.25rem] transition-all duration-500",
              open && "shadow-[0_24px_55px_-24px_rgba(184,134,43,0.45)]",
            )}
          >
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? null : i)}
                className="group flex w-full items-center justify-between gap-6 px-5 py-5 text-left sm:px-7 sm:py-6"
              >
                <span className="flex items-baseline gap-4">
                  <span className={cn("font-mono text-xs", open ? "text-crimson" : "text-gold")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={cn("font-display text-lg font-bold tracking-[-0.01em] transition-colors sm:text-xl", open ? "text-ink" : "text-ink group-hover:text-crimson")}>
                    {item.question}
                  </span>
                </span>
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                    open ? "rotate-45 border-gold bg-gold/15 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]" : "border-ink/20 text-ink-soft group-hover:border-gold",
                  )}
                  aria-hidden
                >
                  <Plus className="h-4.5 w-4.5" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.45, ease: EASE_LUNA }}
                  className="overflow-hidden"
                >
                  <p className="max-w-3xl px-5 pb-7 pl-12 text-[15px] leading-relaxed text-ink-soft sm:px-7 sm:pl-14">{item.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
