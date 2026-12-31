import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Bot, Clapperboard, Code2, TrendingUp } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { departments } from "@/lib/repositories";
import { DEPARTMENTS as STATIC_DEPARTMENTS } from "@/data/services";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Services — Digital, AI Automation, Creative & Growth",
  description:
    "Explore 74 services across four Luna departments: Luna Digital, Luna Automate, Luna Creative and Luna Growth. Websites, AI, content, SEO and ads — one studio.",
  path: "/services",
});

const ICONS: Record<string, typeof Code2> = { "luna-digital": Code2, "luna-automate": Bot, "luna-creative": Clapperboard, "luna-growth": TrendingUp };

const ACCENT_CHIP: Record<string, string> = {
  gold: "bg-gold/15 text-[#7c5410]",
  violet: "bg-royal/12 text-royal",
  crimson: "bg-crimson/12 text-crimson",
  electric: "bg-electric/12 text-electric",
};

/** Department identity for the dark catalogue panel (Digital=electric, Automate=violet, Creative=crimson, Growth=gold). */
const ACCENT_PANEL: Record<string, { glow: string; icon: string }> = {
  gold: { glow: "bg-gold/25", icon: "from-gold-bright to-[#8a5f14] text-[#241a05]" },
  violet: { glow: "bg-royal/45", icon: "from-violet-brand to-electric text-white" },
  crimson: { glow: "bg-crimson/35", icon: "from-crimson-bright to-crimson text-white" },
  electric: { glow: "bg-electric/35", icon: "from-electric-bright to-electric text-white" },
};

export const revalidate = 60;

export default async function ServicesPage() {
  const DEPARTMENTS = await departments.list();
  // Falls back to the static catalogue count only when the repository list is
  // empty (production without database configuration) — never shows 0.
  const totalServices = (DEPARTMENTS.length ? DEPARTMENTS : STATIC_DEPARTMENTS).reduce((n, d) => n + d.capabilities.length, 0);
  return (
    <>
      <PageHero
        eyebrow="Services"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Services" }]}
        title={
          <>
            Everything your presence needs. <span className="text-champagne-gradient">Nothing it doesn’t.</span>
          </>
        }
        description={`${totalServices} services across four departments. Start with one department, or let us compose the blend your business actually needs.`}
      />

      <section className="mesh-light px-4 py-20 sm:px-6 md:px-10 md:py-24" aria-label="Service departments">
        <div className="mx-auto max-w-7xl space-y-8">
          {DEPARTMENTS.map((dept, i) => {
            const Icon = ICONS[dept.slug];
            return (
              <Reveal key={dept.slug} delay={60}>
                <article id={dept.slug} className="scroll-mt-28 overflow-hidden rounded-[1.5rem] glass-frosted shadow-lift">
                  <div className="grid lg:grid-cols-12">
                    <div className="mesh-dark relative overflow-hidden p-8 text-ivory sm:p-10 lg:col-span-4">
                      <div aria-hidden className={cn("pointer-events-none absolute -right-20 -bottom-24 h-64 w-64 rounded-full blur-3xl", ACCENT_PANEL[dept.accent]?.glow)} />
                      <div aria-hidden className={cn("pointer-events-none absolute -top-24 -left-16 h-48 w-48 rounded-full blur-3xl", ACCENT_PANEL[dept.accent]?.glow)} />
                      <div className="relative">
                        <span className={cn("inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br shadow-glass-dark", ACCENT_PANEL[dept.accent]?.icon)}>
                          <Icon className="h-7 w-7" aria-hidden />
                        </span>
                        <p className="mt-6 font-mono text-xs tracking-[0.3em] text-gold-pale/80">{dept.index} — DEPARTMENT</p>
                        <h2 className="mt-2 font-display text-3xl font-bold tracking-[0.04em] uppercase">{dept.name.replace("LUNA ", "Luna ")}</h2>
                        <p className="mt-1 font-cinzel text-[11px] font-semibold tracking-[0.28em] text-gold-pale uppercase">{dept.title}</p>
                        <p className="mt-4 text-[15px] leading-relaxed text-ivory/70">{dept.strapline}</p>
                        <Link
                          href={`/services/${dept.slug}`}
                          className="group mt-7 inline-flex items-center gap-2.5 font-cinzel text-[12px] font-bold tracking-[0.22em] text-gold-pale uppercase"
                          aria-label={`Open the ${dept.name} department page`}
                        >
                          Department Overview
                          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                        </Link>
                      </div>
                    </div>
                    <ul className="grid gap-x-8 p-7 sm:grid-cols-2 sm:p-9 lg:col-span-8" aria-label={`${dept.name} services`}>
                      {dept.capabilities.map((cap) => (
                        <li key={cap.slug}>
                          <Link
                            href={`/services/${dept.slug}/${cap.slug}`}
                            className="group flex items-start justify-between gap-3 border-b border-line py-4"
                            aria-label={`Learn more about ${cap.title}`}
                          >
                            <span>
                              <span className={cn("mr-2.5 inline-flex rounded-full px-2 py-0.5 align-middle font-cinzel text-[9px] font-bold tracking-[0.18em] uppercase", ACCENT_CHIP[dept.accent])}>
                                {dept.shortName}
                              </span>
                              <span className="font-display text-[15px] font-semibold text-ink transition-colors group-hover:text-crimson">{cap.title}</span>
                              <span className="mt-1 line-clamp-2 block text-[13px] leading-relaxed text-ink-soft">{cap.summary}</span>
                            </span>
                            <ArrowUpRight className="mt-1 h-4.5 w-4.5 shrink-0 text-ink-faint transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-crimson" aria-hidden />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
                {i < DEPARTMENTS.length - 1 && <span className="sr-only">Next department</span>}
              </Reveal>
            );
          })}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
