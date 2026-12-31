import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { GlassVariant } from "./liquid-glass-panel";

const VARIANT_CLASS: Record<GlassVariant, string> = {
  frosted: "glass-frosted",
  crystal: "glass-crystal",
  liquid: "glass-liquid",
  iridescent: "glass-iridescent",
};

/** Small translucent pill label — frosted/crystal/liquid finishes. */
export function GlassBadge({
  children,
  variant = "crystal",
  className,
}: {
  children: ReactNode;
  variant?: GlassVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        VARIANT_CLASS[variant],
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.18em] uppercase",
        className,
      )}
    >
      {children}
    </span>
  );
}
