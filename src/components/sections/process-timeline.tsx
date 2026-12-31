"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import type { ProcessStep } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Vertical journey timeline. A gold progress line grows with scroll (GSAP-free
 * Motion `useScroll`); on desktop steps alternate, on mobile they stack cleanly.
 */
export function ProcessTimeline({ steps, dark = false }: { steps: ProcessStep[]; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });

  return (
    <div ref={ref} className="relative">
      <div aria-hidden className={cn("absolute top-0 bottom-0 left-[27px] w-px md:left-1/2 md:-translate-x-1/2", dark ? "bg-ivory/12" : "bg-ink/10")} />
      {!reduce && (
        <motion.div
          aria-hidden
          style={{ scaleY }}
          className="absolute top-0 bottom-0 left-[27px] w-px origin-top bg-gradient-to-b from-gold-bright via-crimson-bright to-royal md:left-1/2 md:-translate-x-1/2"
        />
      )}
      <ol className="space-y-10 md:space-y-16">
        {steps.map((step, i) => {
          const leftSide = i % 2 === 0;
          return (
            <li key={step.index} className="relative pl-16 md:grid md:grid-cols-2 md:gap-16 md:pl-0">
              <span
                aria-hidden
                className={cn(
                  "absolute top-1 left-0 z-10 flex h-14 w-14 items-center justify-center rounded-full border font-display text-sm font-bold shadow-lift md:top-2 md:left-1/2 md:-translate-x-1/2",
                  dark ? "border-ivory/15 bg-abyss-2 text-gold-pale" : "border-gold/30 bg-surface text-ink",
                )}
              >
                {step.index}
              </span>
              <motion.div
                initial={reduce ? undefined : { opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                className={cn(
                  "rounded-[var(--radius-card)] border p-6 sm:p-8",
                  dark ? "glass-dark text-ivory" : "border-line bg-surface shadow-lift",
                  leftSide ? "md:col-start-1 md:text-right" : "md:col-start-2",
                )}
              >
                <h3 className={cn("font-display text-2xl font-bold tracking-[0.04em] uppercase", dark ? "text-ivory" : "text-ink")}>{step.title}</h3>
                <p className={cn("mt-3 text-[15px] leading-relaxed", dark ? "text-ivory/70" : "text-ink-soft")}>{step.detail}</p>
                <ul className={cn("mt-5 flex flex-wrap gap-2", leftSide && "md:justify-end")} aria-label={`${step.title} deliverables`}>
                  {step.deliverables.map((d) => (
                    <li
                      key={d}
                      className={cn(
                        "rounded-full px-3 py-1.5 text-[11px] font-medium tracking-[0.08em] uppercase",
                        dark ? "border border-ivory/15 bg-white/5 text-ivory/80" : "border border-gold/30 bg-gold/8 text-ink-soft",
                      )}
                    >
                      {d}
                    </li>
                  ))}
                </ul>
              </motion.div>
              <span aria-hidden className="hidden md:block" />
            </li>
          );
        })}
      </ol>
    </div>
  );
}
