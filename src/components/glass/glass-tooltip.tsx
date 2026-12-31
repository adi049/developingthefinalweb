import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * CSS-only glass tooltip: reveals on hover AND keyboard focus-within.
 * The trigger keeps its own accessible name; the bubble is decorative
 * (aria-hidden) so screen readers are not spammed.
 */
export function GlassTooltip({
  label,
  side = "left",
  children,
}: {
  label: string;
  side?: "left" | "top" | "bottom";
  children: ReactNode;
}) {
  const position =
    side === "left"
      ? "right-full mr-3 top-1/2 -translate-y-1/2 translate-x-1 group-hover/ltip:translate-x-0 group-focus-within/ltip:translate-x-0"
      : side === "top"
        ? "bottom-full mb-3 left-1/2 -translate-x-1/2 translate-y-1 group-hover/ltip:translate-y-0 group-focus-within/ltip:translate-y-0"
        : "top-full mt-3 left-1/2 -translate-x-1/2 -translate-y-1 group-hover/ltip:translate-y-0 group-focus-within/ltip:translate-y-0";

  return (
    <span className="group/ltip relative inline-flex">
      {children}
      <span
        aria-hidden
        className={cn(
          "glass-dark pointer-events-none absolute z-50 rounded-full px-3.5 py-1.5 font-mono text-[10px] tracking-[0.16em] whitespace-nowrap text-ivory uppercase opacity-0 shadow-glass-dark transition-all duration-300 group-hover/ltip:opacity-100 group-focus-within/ltip:opacity-100",
          position,
        )}
      >
        {label}
      </span>
    </span>
  );
}
