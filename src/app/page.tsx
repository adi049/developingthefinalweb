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
import { Marquee } from "@/components/motion/marquee";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { ProjectGallery } from "@/components/work/project-gallery";
import { ProcessTimeline } from "@/components/sections/process-timeline";
import { TeamSection } from "@/components/sections/team-section";
import { FaqAccordion } from "@/components/sections/faq-accordion";
import { CtaBand } from "@/components/sections/cta-band";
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
const DEPT_CARD_STYLES: Record<string, { ring: string; chip: string; glow: string }> = {
  gold: { ring: "hover:border-gold/60", chip: "bg-gold/12 text-[#7c5410]", glow: "from-gold/25" },
  violet: { ring: "hover:border-royal/50", chip: "bg-royal/10 text-royal", glow: "from-royal/25" },
  crimson: { ring: "hover:border-crimson/50", chip: "bg-crimson/10 text-crimson", glow: "from-crimson/25" },
  electric: { ring: "hover:border-electric/50", chip: "bg-electric/10 text-electric", glow: "from-electric/25" },
};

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

      {/* SECTION 2 — CAPABILITIES MARQUEE */}
      <div className="mesh-dark border-y border-line-light py-5" aria-label="Our capabilities: Digital Development, AI and Automation, Creative, Growth">
        <p className="sr-only">Digital Development, AI &amp; Automation, Creative, Growth</p>
        <Marquee items={["Digital Development", "AI & Automation", "Creative", "Growth"]} />
      </div>

      {/* SECTION 3 — WHAT WE DO */}
      <section id="what-we-do" className="mesh-light scroll-mt-24 px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="what-we-do-heading">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="What We Do"
            title={
              <>
                Four departments. <span className="text-gold-gradient">One creative system.</span>
              </>
            }
            description="Managed By Luna brings design, development, automation, creative and growth together — so every part of your digital presence pulls in the same direction."
          />

          <div className="mt-14 grid gap-6 md:grid-cols-2 md:mt-16">
            {DEPARTMENTS.map((dept, i) => {
              const Icon = DEPT_ICONS[dept.slug];
              const style = DEPT_CARD_STYLES[dept.accent];
              return (
                <Reveal key={dept.slug} delay={(i % 2) * 120}>
                  <article
                    className={cn(
                      "group relative h-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-7 shadow-lift transition-all duration-500 hover:-translate-y-1.5 sm:p-9",
                      style.ring,
                    )}
                  >
                    <div aria-hidden className={cn("pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-gradient-to-br to-transparent opacity-0 blur-2xl transition-opacity duration-700 group-hover:opacity-100", style.glow)} />
                    <div className="relative">
                      <div className="flex items-start justify-between gap-4">
                        <span className={cn("inline-flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3", style.chip)}>
                          <Icon className="h-7 w-7" aria-hidden />
                        </span>
                        <span className="font-mono text-sm text-ink-faint">{dept.index}</span>
                      </div>
                      <h3 className="mt-6 font-display text-[clamp(1.5rem,2.6vw,2rem)] font-bold tracking-[0.05em] text-ink uppercase">
                        {dept.name.replace("LUNA ", "Luna ")}
                      </h3>
                      <p className="mt-1.5 font-cinzel text-[11px] font-semibold tracking-[0.26em] text-gold uppercase">{dept.title}</p>
                      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-soft">{dept.strapline}</p>
                      <ul className="mt-6 flex flex-wrap gap-2" aria-label={`${dept.name} capabilities`}>
                        {dept.capabilities.slice(0, 5).map((c) => (
                          <li key={c.slug} className="rounded-full border border-ink/10 bg-ivory px-3 py-1.5 text-[11px] font-medium tracking-[0.06em] text-ink-soft uppercase">
                            {c.title}
                          </li>
                        ))}
                        <li className="rounded-full bg-abyss px-3 py-1.5 text-[11px] font-semibold tracking-[0.06em] text-ivory uppercase">
                          +{dept.capabilities.length - 5} more
                        </li>
                      </ul>
                      <Link
                        href={`/services/${dept.slug}`}
                        className="group/link mt-8 inline-flex items-center gap-2.5 font-cinzel text-[12px] font-bold tracking-[0.22em] text-ink uppercase transition-colors hover:text-crimson"
                        aria-label={`Explore ${dept.name} services`}
                      >
                        Explore Service
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-ink/20 transition-all duration-300 group-hover/link:border-gold group-hover/link:bg-gold/10">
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
              eyebrow="Selected Work"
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
            eyebrow="Our Process"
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
            eyebrow="Industries"
            title={
              <>
                Built for businesses <span className="text-gold-gradient">like yours.</span>
              </>
            }
            description="Different businesses, different pressures. The solutions rhyme — the workflows differ. Explore the challenges and systems that fit your world."
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map((industry, i) => {
              const Icon = INDUSTRY_ICONS[industry.slug as keyof typeof INDUSTRY_ICONS] ?? Briefcase;
              return (
                <Reveal key={industry.slug} delay={(i % 3) * 110}>
                  <Link
                    href={`/industries/${industry.slug}`}
                    className="group relative block h-full overflow-hidden rounded-[var(--radius-card)] border border-line bg-ivory p-7 transition-all duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lift"
                    aria-label={`Explore solutions for ${industry.title}`}
                  >
                    <span aria-hidden className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-gold/12 blur-2xl opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
                    <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-xl bg-abyss text-gold-pale transition-transform duration-500 group-hover:scale-110">
                      <Icon className="h-6 w-6" aria-hidden />
                    </span>
                    <h3 className="relative mt-5 font-display text-xl leading-snug font-bold text-ink">{industry.title}</h3>
                    <p className="relative mt-2.5 line-clamp-3 text-sm leading-relaxed text-ink-soft">{industry.summary}</p>
                    <span className="relative mt-5 inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.2em] text-crimson uppercase">
                      See Solutions
                      <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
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
              eyebrow="Why Luna"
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
                  <div className="glass-dark h-full rounded-[var(--radius-card)] p-6 transition-transform duration-500 hover:-translate-y-1">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-gold-bright to-[#8a5f14] text-[#241a05]">
                      <Check className="h-4.5 w-4.5" aria-hidden />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-ivory">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ivory/70">{item.detail}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — OUR TEAM */}
      <section id="team-preview" className="scroll-mt-24 px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="team-heading">
        <div className="mx-auto max-w-7xl">
          <TeamSection members={TEAM} />
        </div>
      </section>

      {/* SECTION 9 — FAQ */}
      <section id="faq" className="mesh-light scroll-mt-24 border-t border-line px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="faq-heading">
        <div className="mx-auto max-w-4xl">
          <SectionHeading
            align="center"
            eyebrow="Questions"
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
