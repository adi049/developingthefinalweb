import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Tilt } from "./tilt";
import type { GlassVariant } from "./liquid-glass-panel";

const VARIANT_CLASS: Record<GlassVariant, string> = {
  frosted: "glass-frosted",
  crystal: "glass-crystal",
  liquid: "glass-liquid",
  iridescent: "glass-iridescent",
};

interface CrystalCardProps {
  children: ReactNode;
  variant?: GlassVariant;
  /** Enable pointer tilt (desktop only, auto-gated in <Tilt/>). */
  tilt?: boolean;
  className?: string;
}

/**
 * Glass card with specular edge + inner reflection. Wrap content in a
 * <Tilt> scene via the `tilt` prop for showcase cards.
 */
export function CrystalCard({ children, variant = "crystal", tilt = false, className }: CrystalCardProps) {
  const card = (
    <div className={cn(VARIANT_CLASS[variant], "glass-interactive h-full overflow-hidden", className)}>{children}</div>
  );
  if (!tilt) return card;
  return (
    <div className="tilt-scene h-full">
      <Tilt className="h-full">{card}</Tilt>
    </div>
  );
}
