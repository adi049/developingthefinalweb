import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "@/components/motion/reveal";
import { MoonPhaseMark, type MoonPhase } from "@/components/lunar/moon-phase";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  dark?: boolean;
  className?: string;
  /** Lunar phase storytelling marker rendered above the eyebrow (Part 5). */
  phase?: MoonPhase;
}

/** Consistent editorial heading: Cinzel eyebrow + display title + fluid rule. */
export function SectionHeading({ eyebrow, title, description, align = "left", dark = false, className, phase }: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div className={cn("max-w-3xl", centered && "mx-auto text-center", className)}>
      {phase && (
        <Reveal>
          <MoonPhaseMark phase={phase} tone={dark ? "light" : "dark"} className={cn("mb-4", centered && "justify-center")} />
        </Reveal>
      )}
      <Reveal>
        <p
          className={cn(
            "flex items-center gap-3 font-mono text-[11px] font-medium tracking-[0.3em] uppercase",
            centered && "justify-center",
            dark ? "text-gold-pale/90" : "text-gold",
          )}
        >
          <span aria-hidden className={cn("h-px w-10 bg-gradient-to-r from-transparent", dark ? "via-gold-pale/60" : "via-gold/70")} />
          {eyebrow}
          {centered && <span aria-hidden className="h-px w-10 bg-gradient-to-l from-transparent via-gold/60" />}
        </p>
      </Reveal>
      <Reveal delay={90}>
        <h2
          className={cn(
            "mt-5 font-display text-[clamp(2rem,5vw,3.4rem)] leading-[1.08] font-bold tracking-[0.01em] text-balance",
            dark ? "text-ivory" : "text-ink",
          )}
        >
          {title}
        </h2>
      </Reveal>
      {description && (
        <Reveal delay={180}>
          <p className={cn("mt-5 text-base leading-relaxed sm:text-lg", dark ? "text-ivory/70" : "text-ink-soft")}>{description}</p>
        </Reveal>
      )}
    </div>
  );
}
