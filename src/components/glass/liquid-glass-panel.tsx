import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type GlassVariant = "frosted" | "crystal" | "liquid" | "iridescent";

const VARIANT_CLASS: Record<GlassVariant, string> = {
  frosted: "glass-frosted",
  crystal: "glass-crystal",
  liquid: "glass-liquid",
  iridescent: "glass-iridescent",
};

interface LiquidGlassPanelProps {
  children: ReactNode;
  variant?: GlassVariant;
  /** Hover brightening + lift-ready transition (glass-interactive). */
  interactive?: boolean;
  className?: string;
}

/**
 * Multi-layer liquid-glass surface. The visual depth comes from the CSS
 * recipe in globals.css (tint, diffusion, specular edge, inner
 * reflection, depth shadow) — this component only assigns the variant.
 */
export function LiquidGlassPanel({ children, variant = "crystal", interactive = false, className }: LiquidGlassPanelProps) {
  return (
    <div className={cn(VARIANT_CLASS[variant], interactive && "glass-interactive", "overflow-hidden", className)}>
      {children}
    </div>
  );
}

/**
 * Slow-drifting pearl surface for showcase moments (CTAs, hero accents).
 * Iridescent brand reflections animate via CSS; reduced-motion stops it.
 */
export function IridescentSurface({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("glass-iridescent overflow-hidden", className)}>{children}</div>
  );
}
