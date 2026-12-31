import { cn } from "@/lib/utils";

/**
 * Decorative floating glass element (orb / shard / halo ring).
 * Pure CSS drift — the parent controls placement. Always aria-hidden;
 * sibling content must remain fully readable above it.
 */
export function FloatingGlassElement({
  shape = "orb",
  tint = "gold",
  className,
  delay = "0s",
}: {
  shape?: "orb" | "shard" | "ring";
  tint?: "gold" | "electric" | "crimson" | "violet" | "pearl";
  className?: string;
  delay?: string;
}) {
  const tintClass =
    tint === "gold"
      ? "from-gold-bright/40 via-gold/10 to-transparent shadow-[0_0_60px_rgba(212,175,55,0.35)]"
      : tint === "electric"
        ? "from-electric-bright/35 via-electric/10 to-transparent shadow-[0_0_60px_rgba(91,140,255,0.3)]"
        : tint === "crimson"
          ? "from-crimson-bright/35 via-crimson/10 to-transparent shadow-[0_0_60px_rgba(190,18,60,0.3)]"
          : tint === "violet"
            ? "from-violet-brand/35 via-royal/10 to-transparent shadow-[0_0_60px_rgba(124,58,237,0.35)]"
            : "from-white/45 via-white/10 to-transparent shadow-[0_0_60px_rgba(255,255,255,0.25)]";

  if (shape === "ring") {
    return (
      <span
        aria-hidden
        className={cn(
          "animate-float pointer-events-none absolute rounded-full border border-white/25",
          "shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]",
          className,
        )}
        style={{ animationDelay: delay }}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        "animate-float pointer-events-none absolute bg-gradient-to-br backdrop-blur-[2px]",
        shape === "orb" ? "rounded-full" : "rounded-[38%_62%_55%_45%/48%_40%_60%_52%]",
        tintClass,
        className,
      )}
      style={{ animationDelay: delay }}
    />
  );
}
