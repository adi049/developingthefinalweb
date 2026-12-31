import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Briefcase,
  Camera,
  Check,
  Clapperboard,
  Code2,
  GraduationCap,
  Sparkles,
  Stethoscope,
  TrendingUp,
  UtensilsCrossed,
} from "lucide-react";
import { HomeHero } from "@/components/sections/home-hero";
import { MoonPhaseIndicator } from "@/components/lunar/moon-phase-indicator";
import { MoonPhaseMark } from "@/components/lunar/moon-phase";
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { ProjectGallery } from "@/components/work/project-gallery";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { TeamSection } from "@/components/sections/team-section";
import { FaqAccordion } from "@/components/sections/faq-accordion";
import { CtaBand } from "@/components/sections/cta-band";
import { CrystalCard } from "@/components/glass/crystal-card";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { departments, industries, portfolioCategories, projects, staticContent } from "@/lib/repositories";
import { cn } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Managed By Luna | Premium Websites, AI Automation, Creative & Growth",
  description: siteConfig.description,
  path: "/",
  keywords: ["digital agency", "website development", "AI automation", "social media management", "creative studio"],
});

const DEPT_ICONS: Record<string, typeof Code2> = { "luna-digital": Code2, "luna-automate": Bot, "luna-creative": Clapperboard, "luna-growth": TrendingUp };
const DEPT_CARD_STYLES: Record<string, { ring: string; chip: string; chipDark: string; glow: string; labelText: string }> = {
  gold: { ring: "hover:border-gold/70", chip: "bg-gold/15 text-[#7c5410]", chipDark: "from-gold-bright/50", glow: "from-gold/40", labelText: "text-[#8a5f14]" },
  violet: { ring: "hover:border-royal/60", chip: "bg-royal/12 text-royal", chipDark: "from-violet-brand/60", glow: "from-royal/35", labelText: "text-royal" },
  crimson: { ring: "hover:border-crimson/60", chip: "bg-crimson/12 text-crimson", chipDark: "from-crimson-bright/55", glow: "from-crimson/35", labelText: "text-crimson" },
  electric: { ring: "hover:border-electric/60", chip: "bg-electric/12 text-electric", chipDark: "from-electric-bright/55", glow: "from-electric/35", labelText: "text-electric" },
};

const INDUSTRY_AMBIENT = [
  "from-royal/30 via-abyss to-crimson/25",
  "from-crimson/30 via-abyss to-gold/20",
  "from-electric/25 via-abyss to-royal/30",
  "from-gold/25 via-abyss to-crimson/25",
  "from-violet-brand/30 via-abyss to-electric/20",
  "from-crimson-bright/25 via-abyss to-gold/25",
] as const;

const INDUSTRY_ICONS = {
  "clinics-healthcare": Stethoscope,
  "wellness-beauty": Sparkles,
  "coaching-education": GraduationCap,
  "restaurants-hospitality": UtensilsCrossed,
  "photography-creative": Camera,
  "general-businesses": Briefcase,
} as const;

const WHY_LUNA = [
  {
    title: "Every digital capability, one studio",
    detail: "Websites, automation, creative content and growth marketing under one roof — so your presence stays consistent instead of fragmenting across freelancers.",
  },
  {
    title: "Technology-driven, business-first",
    detail: "We build with modern engineering and connect the tools you already use. The measure is never novelty — it is whether enquiry, booking and follow-up actually improve.",
  },
  {
    title: "Creative execution you can see",
    detail: "Strong design, photography and editing are in-house disciplines, not afterthoughts. Your brand looks the same — carefully — everywhere it appears.",
  },
  {
    title: "Honest, ongoing support",
    detail: "Launch is the start. Maintenance, content care and plain-language reporting keep everything improving, with a human accountable on the other end.",
  },
];

export const revalidate = 60;

export default async function HomePage() {
  const [DEPARTMENTS, PROJECTS, PORTFOLIO_CATEGORIES, INDUSTRIES, PROCESS_STEPS, FAQS, TEAM] = await Promise.all([
    departments.list(),
    projects.list(),
    portfolioCategories.listActive(),
    industries.list(),
    staticContent.processSteps(),
    staticContent.faqs(),
    staticContent.team(),
  ]);
  return (
    <>
      {/* SECTION 1 — HERO */}
      <HomeHero />
      <MoonPhaseIndicator />

      {/* SECTION 2 — CAPABILITIES MARQUEE */}
      <div className="mesh-dark relative overflow-hidden border-y border-line-light py-6" aria-label="Our capabilities: Digital Development, AI and Automation, Creative, Growth">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/60 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 h-24 w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-royal/25 blur-3xl" />
        <p className="sr-only">Digital Development, AI &amp; Automation, Creative, Growth</p>
        <Marquee items={["Digital Development", "AI & Automation", "Creative", "Growth"]} />
      </div>

      {/* SECTION 3 — WHAT WE DO */}
      <section id="what-we-do" className="mesh-light scroll-mt-24 px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="what-we-do-heading">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="What We Do" phase="first-quarter"
            title={
              <>
                Four departments. <span className="text-gold-gradient">One creative system.</span>
              </>
            }
            description="Managed By Luna brings design, development, automation, creative and growth together — so every part of your digital presence pulls in the same direction."
          />

          <div className="relative mt-14 grid gap-6 md:mt-20 md:grid-cols-2 lg:gap-8">
            <div aria-hidden className="liquid-distort-soft animate-blob pointer-events-none absolute -top-10 right-[12%] hidden h-72 w-72 bg-gradient-to-br from-gold/20 via-crimson/10 to-electric/15 blur-2xl lg:block" />
            {DEPARTMENTS.map((dept, i) => {
              const Icon = DEPT_ICONS[dept.slug];
              const style = DEPT_CARD_STYLES[dept.accent];
              return (
                <Reveal key={dept.slug} delay={(i % 2) * 120} className={cn(i % 2 === 1 && "lg:mt-16")}>
                  <article
                    className={cn(
                      "glass-frosted group relative h-full overflow-hidden rounded-[var(--radius-glass)] p-7 transition-all duration-700 hover:-translate-y-1.5 sm:p-10",
                      style.ring,
                    )}
                  >
                    <div aria-hidden className={cn("pointer-events-none absolute -top-28 -right-28 h-64 w-64 rounded-full bg-gradient-to-br to-transparent opacity-60 blur-3xl transition-opacity duration-700 group-hover:opacity-100", style.glow)} />
                    <span aria-hidden className="pointer-events-none absolute -right-2 -bottom-7 font-display text-[7.5rem] leading-none font-extrabold text-ink/[0.06] select-none">
                      {dept.index}
                    </span>
                    <div className="relative">
                      <div className="flex items-start justify-between gap-4">
                        <span className={cn("glass-crystal inline-flex h-15 w-15 items-center justify-center rounded-2xl text-gold-pale shadow-glass-dark transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3")}>
                          <Icon className="h-7 w-7" aria-hidden />
                        </span>
                        <span className="font-mono text-sm tracking-[0.2em] text-ink-faint">{dept.index}</span>
                      </div>
                      <h3 className="mt-7 font-display text-[clamp(1.7rem,3vw,2.3rem)] leading-[1.08] font-extrabold tracking-[-0.015em] text-ink">
                        {dept.name.replace("LUNA ", "Luna ")}
                      </h3>
                      <p className={cn("mt-2 font-mono text-[11px] font-medium tracking-[0.26em] uppercase", style.labelText)}>{dept.title}</p>
                      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">{dept.strapline}</p>
                      <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${dept.name} capabilities`}>
                        {dept.capabilities.slice(0, 5).map((c) => (
                          <li key={c.slug} className="glass-frosted rounded-full px-3 py-1.5 font-mono text-[10px] font-medium tracking-[0.08em] text-ink-soft uppercase">
                            {c.title}
                          </li>
                        ))}
                        <li className="rounded-full bg-abyss px-3 py-1.5 font-mono text-[10px] font-medium tracking-[0.08em] text-ivory uppercase">
                          +{dept.capabilities.length - 5} more
                        </li>
                      </ul>
                      <Link
                        href={`/services/${dept.slug}`}
                        className="group/link mt-9 inline-flex items-center gap-2.5 font-mono text-[11px] font-medium tracking-[0.18em] text-ink uppercase transition-colors hover:text-crimson"
                        aria-label={`Explore ${dept.name} services`}
                      >
                        Explore Service
                        <span className="glass-frosted inline-flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 group-hover/link:border-gold group-hover/link:bg-gold/15">
                          <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-0.5" aria-hidden />
                        </span>
                      </Link>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>


      {/* SECTION 4 — SELECTED WORK */}
      <section id="selected-work" className="scroll-mt-24 border-y border-line bg-surface-2/60 px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="selected-work-heading">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              eyebrow="Selected Work" phase="waxing-gibbous"
              title={
                <>
                  Work we’re <span className="text-gold-gradient">proud to point to.</span>
                </>
              }
              description="Real, live projects — every one linking to its production website. Filter by the kind of work you need."
              className="max-w-2xl"
            />
            <Reveal delay={150}>
              <Button href="/work" variant="outline" className="hidden sm:inline-flex">
                View All Work <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Button>
            </Reveal>
          </div>
          <div className="mt-12">
            <ProjectGallery allProjects={PROJECTS} categories={PORTFOLIO_CATEGORIES} showSearch={false} />
          </div>
          <div className="mt-10 sm:hidden">
            <Button href="/work" variant="outline" className="w-full">
              View All Work <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 5 — OUR PROCESS */}
      <section id="process-preview" className="mesh-light px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="process-heading">
        <div className="mx-auto max-w-6xl">
          <SectionHeading
            align="center"
            eyebrow="Our Process" phase="waning-gibbous"
            title={
              <>
                From first conversation <span className="text-gold-gradient">to ongoing support.</span>
              </>
            }
            description="Six honest stages. You always know what is happening, what we need from you, and what comes next."
          />
          <div className="mt-16 md:mt-20">
            <ProcessTimeline steps={PROCESS_STEPS} />
          </div>
          <Reveal className="mt-14 text-center">
            <Button href="/process" variant="abyss">
              See the Full Process <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          </Reveal>
        </div>
      </section>

      {/* SECTION 6 — INDUSTRIES */}
      <section id="industries-preview" className="scroll-mt-24 border-y border-line bg-surface px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="industries-heading">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Industries" phase="waxing-crescent"
            title={
              <>
                Built for businesses <span className="text-gold-gradient">like yours.</span>
              </>
            }
            description="Different businesses, different pressures. The solutions rhyme — the workflows differ. Explore the challenges and systems that fit your world."
          />
          <div className="relative mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <div aria-hidden className="liquid-distort-soft animate-blob pointer-events-none absolute top-[30%] left-[38%] hidden h-80 w-80 bg-gradient-to-br from-electric/15 via-royal/15 to-crimson/15 blur-2xl lg:block" />
            {INDUSTRIES.map((industry, i) => {
              const Icon = INDUSTRY_ICONS[industry.slug as keyof typeof INDUSTRY_ICONS] ?? Briefcase;
              return (
                <Reveal key={industry.slug} delay={(i % 3) * 110}>
                  <Link
                    href={`/industries/${industry.slug}`}
                    className={cn(
                      "group relative block h-full overflow-hidden rounded-[var(--radius-glass)] bg-gradient-to-br p-6 shadow-lift transition-all duration-700 hover:-translate-y-1.5 hover:shadow-[0_36px_80px_-30px_rgba(3,2,6,0.7)] sm:p-7",
                      INDUSTRY_AMBIENT[i % INDUSTRY_AMBIENT.length],
                    )}
                    aria-label={`Explore solutions for ${industry.title}`}
                  >
                    <span aria-hidden className="absolute -top-10 -right-10 h-32 w-32 rounded-full bg-white/10 blur-2xl transition-opacity duration-700 group-hover:opacity-100" />
                    <span className="relative flex items-start justify-between">
                      <span className="glass-liquid inline-flex h-13 w-13 items-center justify-center rounded-2xl text-gold-pale transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
                        <Icon className="h-6 w-6" aria-hidden />
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.24em] text-ivory/50">{String(i + 1).padStart(2, "0")}</span>
                    </span>
                    <span className="glass-liquid relative mt-16 block rounded-2xl p-5 text-ivory sm:mt-20">
                      <span className="block font-display text-xl leading-snug font-bold tracking-[-0.01em]">{industry.title}</span>
                      <span className="mt-2 block line-clamp-3 text-sm leading-relaxed text-ivory/75">{industry.summary}</span>
                      <span className="mt-5 inline-flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.2em] text-gold-pale uppercase">
                        See Solutions
                        <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                      </span>
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>


      {/* SECTION 7 — WHY LUNA */}
      <section id="why-luna" className="mesh-dark noise-overlay relative overflow-hidden px-4 py-20 text-ivory sm:px-6 md:px-10 md:py-28" aria-labelledby="why-luna-heading">
        <div aria-hidden className="pointer-events-none absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-crimson/20 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-royal/30 blur-3xl" />
        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal>
              <div className="relative mx-auto max-w-sm">
                <div aria-hidden className="absolute -inset-6 rounded-full bg-gold/15 blur-3xl" />
                <div
                  aria-hidden
                  className="animate-spin-slow absolute -inset-2.5 rounded-full opacity-70 blur-[2px]"
                  style={{
                    background:
                      "conic-gradient(from 0deg, rgba(212,175,55,0) 0deg, rgba(212,175,55,0.55) 60deg, rgba(91,140,255,0.4) 130deg, rgba(190,18,60,0.35) 210deg, rgba(124,58,237,0.4) 290deg, rgba(212,175,55,0) 360deg)",
                    maskImage: "radial-gradient(closest-side, transparent 78%, #000 79%, #000 92%, transparent 93%)",
                    WebkitMaskImage: "radial-gradient(closest-side, transparent 78%, #000 79%, #000 92%, transparent 93%)",
                  }}
                />
                <div aria-hidden className="absolute -inset-1 rounded-full border border-gold/30" />
                <Image
                  src={siteConfig.logo}
                  alt={`${siteConfig.name} official crest — gold crescent and M monogram`}
                  width={512}
                  height={512}
                  className="relative aspect-square w-full rounded-full object-cover shadow-glass-dark ring-1 ring-gold/40"
                />
              </div>
            </Reveal>
            <Reveal delay={120}>
              <p className="mt-8 text-center font-serif text-xl text-ivory/75 italic">
                “Not just a digital agency. <span className="text-champagne-gradient not-italic">A creative system.</span>”
              </p>
            </Reveal>
          </div>
          <div className="lg:col-span-7">
            <SectionHeading
              dark
              eyebrow="Why Luna" phase="full"
              title={
                <>
                  Advantages you can <span className="text-champagne-gradient">actually feel.</span>
                </>
              }
              description="No invented statistics, no borrowed logos. Just the structural reasons clients stay: everything digital, handled by one accountable studio."
            />
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {WHY_LUNA.map((item, i) => (
                <Reveal key={item.title} delay={i * 100}>
                  <CrystalCard variant={i % 2 === 0 ? "liquid" : "crystal"} tilt className="rounded-[var(--radius-glass)] p-6 text-ivory">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-gold-bright to-[#8a5f14] text-[#241a05] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
                      <Check className="h-4.5 w-4.5" aria-hidden />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.01em] text-ivory">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ivory/70">{item.detail}</p>
                  </CrystalCard>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — OUR TEAM */}
      <section id="team-preview" className="scroll-mt-24 px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="team-heading">
        <div className="mx-auto max-w-7xl">
          <MoonPhaseMark phase="last-quarter" className="mb-6" />
          <TeamSection members={TEAM} />
        </div>
      </section>

      {/* SECTION 9 — FAQ */}
      <section id="faq" className="mesh-light scroll-mt-24 border-t border-line px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="faq-heading">
        <div className="mx-auto max-w-4xl">
          <SectionHeading
            align="center"
            eyebrow="Questions" phase="waning-crescent"
            title={
              <>
                Everything you’d <span className="text-gold-gradient">ask us first.</span>
              </>
            }
            description="Straight answers about services, process, pricing and support. Anything else — just ask us directly."
          />
          <Reveal className="mt-12">
            <FaqAccordion items={FAQS} />
          </Reveal>
          <Reveal className="mt-10 text-center">
            <p className="text-sm text-ink-soft">
              Still curious? <Link href="/contact" className="link-sweep font-semibold text-crimson">Ask us anything</Link> — a human replies.
            </p>
          </Reveal>
        </div>
      </section>

      {/* SECTION 10 — FINAL CTA */}
      <CtaBand />

    </>
  );
}
