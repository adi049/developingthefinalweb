"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Plus } from "lucide-react";
import type { FaqItem } from "@/lib/types";
import { cn, EASE_LUNA } from "@/lib/utils";

/** Accessible accordion (button + aria-expanded/controls, keyboard friendly). */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const reduce = useReducedMotion();
  const baseId = useId();

  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item, i) => {
        const open = openIndex === i;
        const panelId = `${baseId}-panel-${i}`;
        const buttonId = `${baseId}-button-${i}`;
        return (
          <div key={item.question}>
            <h3>
              <button
                type="button"
                id={buttonId}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenIndex(open ? null : i)}
                className="group flex w-full items-center justify-between gap-6 py-6 text-left"
              >
                <span className="flex items-baseline gap-4">
                  <span className={cn("font-mono text-xs", open ? "text-crimson" : "text-gold")}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={cn("font-display text-lg font-semibold transition-colors sm:text-xl", open ? "text-ink" : "text-ink group-hover:text-crimson")}>
                    {item.question}
                  </span>
                </span>
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                    open ? "rotate-45 border-gold bg-gold/10 text-ink" : "border-ink/20 text-ink-soft group-hover:border-gold",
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
                  <p className="max-w-3xl pr-10 pb-7 pl-10 text-[15px] leading-relaxed text-ink-soft sm:pl-12">{item.answer}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
