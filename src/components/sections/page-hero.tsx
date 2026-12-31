import type { ReactNode } from "react";
import Image from "next/image";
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
  /** Department accent — tints the ambient environment (Digital=electric, Automate=violet, Creative=crimson, Growth=gold). */
  accent?: "gold" | "crimson" | "violet" | "electric";
  /** Optional lunar photograph composition shown right (department identity, Part 9/10). */
  image?: { src: string; alt: string };
}

const ACCENT_ENV: Record<NonNullable<PageHeroProps["accent"]>, { primary: string; secondary: string; blob: string }> = {
  gold: { primary: "bg-gold/25", secondary: "bg-crimson/20", blob: "from-gold/35 via-crimson/25 to-gold-pale/20" },
  violet: { primary: "bg-royal/40", secondary: "bg-electric/25", blob: "from-violet-brand/45 via-electric/30 to-crimson/25" },
  crimson: { primary: "bg-crimson/35", secondary: "bg-gold/20", blob: "from-crimson/40 via-crimson-bright/30 to-gold/30" },
  electric: { primary: "bg-electric/35", secondary: "bg-royal/30", blob: "from-electric/40 via-electric-bright/30 to-royal/35" },
};

/** Dark cinematic header band for inner pages — carries the abyss/gold identity, optionally tinted per department. */
export function PageHero({ eyebrow, title, description, breadcrumbs, className, accent, image }: PageHeroProps) {
  const env = accent ? ACCENT_ENV[accent] : null;
  return (
    <section className={cn("mesh-dark noise-overlay relative overflow-hidden pt-36 pb-16 text-ivory sm:pt-40 md:pb-20", className)}>
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/50 to-transparent" />
      <div aria-hidden className={cn("animate-drift pointer-events-none absolute -top-40 right-[-10%] h-[28rem] w-[28rem] rounded-full blur-3xl", env ? env.primary : "bg-royal/30")} />
      <div aria-hidden className={cn("pointer-events-none absolute bottom-[-30%] left-[-8%] h-96 w-96 rounded-full blur-3xl", env ? env.secondary : "bg-crimson/20")} />
      <div aria-hidden className="pointer-events-none absolute top-1/3 left-1/2 h-56 w-[36rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute top-[12%] right-[14%] hidden lg:block">
        <div className={cn("liquid-distort-soft animate-blob h-44 w-44 blur-2xl bg-gradient-to-br", env ? env.blob : "from-electric/25 via-royal/25 to-gold/20")} />
      </div>
      {image && (
        <div className="pointer-events-none absolute top-1/2 right-[3%] hidden -translate-y-1/2 [mask-image:linear-gradient(90deg,transparent,#000_16%)] md:block xl:right-[6%]">
          <div className="lunar-ring relative aspect-square w-44 overflow-hidden rounded-full lg:w-60 xl:w-72">
            <Image src={image.src} alt={image.alt} width={640} height={640} className="h-full w-full object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-tr from-lunar-obsidian/45 via-transparent to-white/10" />
            <div aria-hidden className="absolute inset-0 rounded-full shadow-[inset_0_0_42px_rgba(8,11,18,0.55)]" />
          </div>
          <div aria-hidden className="lunar-orbit absolute -inset-4 rounded-full border border-moonstone/20">
            <span className="absolute top-[5%] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-gold-pale shadow-[0_0_8px_2px_rgba(253,230,138,0.5)]" />
          </div>
          <div aria-hidden className="absolute -inset-9 -rotate-[16deg] scale-y-[0.4] rounded-full border border-moonstone/12" />
        </div>
      )}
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
