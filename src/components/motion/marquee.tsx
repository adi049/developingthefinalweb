"use client";

import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { Sparkle } from "lucide-react";

interface MarqueeProps {
  items: string[];
  className?: string;
  dark?: boolean;
}

/** Elegant capabilities marquee. CSS-driven, pauses under reduced motion. */
export function Marquee({ items, className, dark = true }: MarqueeProps) {
  const reduce = useReducedMotion();
  const doubled = [...items, ...items];
  return (
    <div
      className={cn("marquee-mask overflow-hidden", className)}
      role="presentation"
      aria-hidden="true"
    >
      <div className={cn("flex w-max items-center gap-10 pr-10", !reduce && "animate-marquee")}>
        {doubled.map((item, i) => (
          <span key={i} className="flex items-center gap-10">
            <span
              className={cn(
                "font-display text-sm font-semibold tracking-[0.3em] whitespace-nowrap uppercase sm:text-base",
                dark ? "text-ivory/85" : "text-ink/80",
              )}
            >
              {item}
            </span>
            <Sparkle className={cn("h-3.5 w-3.5 shrink-0", dark ? "text-gold-bright" : "text-gold")} aria-hidden />
          </span>
        ))}
      </div>
    </div>
  );
}
