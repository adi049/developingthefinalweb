"use client";

import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { useRef } from "react";
import type { ProcessStep } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Vertical journey timeline. A luminous gradient line grows with scroll
 * (Motion `useScroll`); glowing glass orbs mark each stage and the cards
 * alternate sides on desktop, stacking cleanly on mobile.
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
          className="absolute top-0 bottom-0 left-[27px] w-[2px] origin-top bg-gradient-to-b from-gold-bright via-crimson-bright to-royal shadow-[0_0_12px_rgba(212,175,55,0.55)] md:left-1/2 md:-translate-x-1/2"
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
                  "absolute top-1 left-0 z-10 flex h-14 w-14 items-center justify-center rounded-full font-mono text-sm font-medium shadow-lift md:top-2 md:left-1/2 md:-translate-x-1/2",
                  dark
                    ? "glass-liquid text-gold-pale"
                    : "glass-frosted border-gold/40 text-ink",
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
                  "glass-interactive rounded-[var(--radius-glass)] p-6 sm:p-8",
                  dark ? "glass-liquid text-ivory" : "glass-frosted text-ink",
                  leftSide ? "md:col-start-1 md:text-right" : "md:col-start-2",
                )}
              >
                <p className={cn("font-mono text-[10px] font-medium tracking-[0.28em] uppercase", dark ? "text-gold-pale/80" : "text-gold")}>
                  Stage {step.index}
                </p>
                <h3 className={cn("mt-2 font-display text-2xl font-extrabold tracking-[-0.015em]", dark ? "text-ivory" : "text-ink")}>{step.title}</h3>
                <p className={cn("mt-3 text-[15px] leading-relaxed", dark ? "text-ivory/70" : "text-ink-soft")}>{step.detail}</p>
                <ul className={cn("mt-5 flex flex-wrap gap-2", leftSide && "md:justify-end")} aria-label={`${step.title} deliverables`}>
                  {step.deliverables.map((d) => (
                    <li
                      key={d}
                      className={cn(
                        "rounded-full px-3 py-1.5 font-mono text-[10px] font-medium tracking-[0.08em] uppercase",
                        dark ? "glass-dark text-ivory/80" : "glass-frosted text-ink-soft",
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
