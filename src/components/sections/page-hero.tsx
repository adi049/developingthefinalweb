import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  breadcrumbs?: { label: string; href?: string }[];
  className?: string;
}

/** Dark cinematic header band for inner pages — carries the abyss/gold identity. */
export function PageHero({ eyebrow, title, description, breadcrumbs, className }: PageHeroProps) {
  return (
    <section className={cn("mesh-dark noise-overlay relative overflow-hidden pt-36 pb-16 text-ivory sm:pt-40 md:pb-20", className)}>
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/50 to-transparent" />
      <div aria-hidden className="animate-drift pointer-events-none absolute -top-40 right-[-10%] h-[28rem] w-[28rem] rounded-full bg-royal/30 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute bottom-[-30%] left-[-8%] h-96 w-96 rounded-full bg-crimson/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute top-1/3 left-1/2 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute top-[12%] right-[14%] hidden lg:block">
        <div className="liquid-distort-soft animate-blob h-44 w-44 bg-gradient-to-br from-electric/25 via-royal/25 to-gold/20 blur-2xl" />
      </div>
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 md:px-10">
        {breadcrumbs && (
          <Reveal>
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 font-cinzel text-[11px] tracking-[0.2em] uppercase">
              {breadcrumbs.map((crumb, i) => (
                <span key={crumb.label} className="flex items-center gap-1.5">
                  {crumb.href && i < breadcrumbs.length - 1 ? (
                    <Link href={crumb.href} className="text-ivory/55 transition-colors hover:text-gold-pale">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={i === breadcrumbs.length - 1 ? "page" : undefined} className="text-gold-pale">
                      {crumb.label}
                    </span>
                  )}
                  {i < breadcrumbs.length - 1 && <ChevronRight className="h-3.5 w-3.5 text-ivory/35" aria-hidden />}
                </span>
              ))}
            </nav>
          </Reveal>
        )}
        <Reveal delay={80}>
          <p className="mt-8 flex items-center gap-3 font-cinzel text-[11px] font-semibold tracking-[0.38em] text-gold-pale/90 uppercase">
            <span aria-hidden className="h-px w-10 bg-gradient-to-r from-transparent via-gold-pale/60" /> {eyebrow}
          </p>
        </Reveal>
        <Reveal delay={160}>
          <h1 className="mt-5 max-w-4xl font-display text-[clamp(2.4rem,6vw,4.2rem)] leading-[1.04] font-extrabold tracking-[-0.02em] text-balance">{title}</h1>
        </Reveal>
        {description && (
          <Reveal delay={240}>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-ivory/70 sm:text-lg">{description}</p>
          </Reveal>
        )}
      </div>
    </section>
  );
}
