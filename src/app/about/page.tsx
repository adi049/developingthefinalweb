import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Compass, Eye, HeartHandshake, Lightbulb, Repeat2, Scale, Target } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { Reveal, MaskReveal } from "@/components/motion/reveal";
import { TeamSection } from "@/components/sections/team-section";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/config/site";
import { departments, staticContent } from "@/lib/repositories";
import { DEPARTMENTS as STATIC_DEPARTMENTS } from "@/data/services";
import { cn } from "@/lib/utils";

const ACCENT_TEXT_DARK: Record<string, string> = {
  gold: "text-gold-pale/90",
  violet: "text-[#c4b5fd]",
  crimson: "text-[#fb7185]",
  electric: "text-electric-bright",
};

export const metadata: Metadata = buildMetadata({
  title: "About the Studio",
  description:
    "Managed By Luna is a premium digital growth, technology, creative and automation studio. Meet the people, philosophy and working approach behind the brand.",
  path: "/about",
});

const BELIEFS = [
  { icon: Compass, title: "Strategy before screens", detail: "Beautiful is easy to fake. We start with what your business needs to happen — enquiries, bookings, follow-ups — and design backwards from there." },
  { icon: Eye, title: "Identity leads, trends follow", detail: "Your brand is not a filter applied at the end. Typography, colour and imagery are composed as one identity system, so everything looks like you." },
  { icon: Repeat2, title: "Systems beat sprints", detail: "Content, follow-up and reporting fail when they depend on memory. We build rhythms and small automations that keep working on ordinary tired days." },
  { icon: Scale, title: "Honesty compounds", detail: "No guaranteed rankings, no viral promises, no invented numbers. Straight reporting builds the kind of trust long partnerships are made of." },
  { icon: Lightbulb, title: "Technology should disappear", detail: "The best automation is invisible: a reply that arrived instantly, a reminder that stopped a no-show, a report that wrote itself." },
  { icon: HeartHandshake, title: "Humans stay in control", detail: "AI assistants answer from your approved information and hand over to people early. Judgment remains yours — and ours, in conversation." },
];

const APPROACH = [
  { step: "Discover", detail: "We listen first: your business, customers, current presence and constraints." },
  { step: "Plan", detail: "A scoped proposal with sequence, milestones and what we need from you." },
  { step: "Create", detail: "Design, build, content and automations — reviewed with you at real milestones." },
  { step: "Launch & support", detail: "Deliberate go-live, then maintenance, care and clear monthly reporting." },
];

export const revalidate = 60;

export default async function AboutPage() {
  const [TEAM, DEPARTMENTS] = await Promise.all([staticContent.team(), departments.list()]);
  // Display count falls back to the static catalogue only when the repository
  // list is empty (production without database configuration) — never shows 0.
  const capabilityCount = (DEPARTMENTS.length ? DEPARTMENTS : STATIC_DEPARTMENTS).reduce((n, d) => n + d.capabilities.length, 0);
  return (
    <>
      <PageHero
        eyebrow="About the Studio"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "About" }]}
        title={
          <>
            Not just a digital agency. <span className="text-champagne-gradient">A creative system.</span>
          </>
        }
        description="Managed By Luna brings together design, development, strategy, content, automation and growth to help businesses create a stronger, more consistent online presence."
      />

      {/* Story */}
      <section className="mesh-light px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="story-heading">
        <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <SectionHeading
              eyebrow="Our Story"
              title={
                <>
                  One identity. <span className="text-gold-gradient">Multiple strengths.</span>
                </>
              }
            />
            <Reveal delay={120}>
              <div className="mt-7 space-y-5 text-base leading-relaxed text-ink-soft sm:text-lg">
                <p>
                  Managed By Luna began with a simple frustration: businesses were juggling a website person, a social
                  media person, an ads person and a dozen forgotten passwords — and none of it looked or worked like one
                  brand. We built the studio we wanted to hire: development, creative craft, automation and growth
                  thinking under a single name, holding a single standard.
                </p>
                <p>
                  The crescent in our crest is deliberate. Luna is the moon — constant, calm, present even at night.
                  That is the promise: a digital presence that keeps working quietly after hours, presenting your best
                  work, capturing enquiries and following up, while you sleep.
                </p>
                <p className="font-serif text-xl text-ink italic">
                  Ideas • Strategy • Growth — in that order, every time. First the idea worth building, then the
                  strategy to build it properly, then the patient work of growth.
                </p>
              </div>
            </Reveal>
            <Reveal delay={200}>
              <div className="mt-9 flex items-center gap-5">
                <Image src={siteConfig.logoSmall} alt="" width={256} height={256} className="h-16 w-16 rounded-full object-cover ring-1 ring-gold/40" />
                <div>
                  <p className="font-display text-lg font-bold tracking-[0.06em] text-ink uppercase">Managed By Luna</p>
                  <p className="font-cinzel text-[10px] tracking-[0.3em] text-gold uppercase">{siteConfig.tagline}</p>
                </div>
              </div>
            </Reveal>
          </div>
          <div className="lg:col-span-5">
            <MaskReveal>
              <div className="relative overflow-hidden rounded-[1.5rem] shadow-glass-dark">
                <Image
                  src={siteConfig.crescentArtwork}
                  alt="The Luna crescent — faceted glass moon in cosmic crimson, violet and blue, the studio's emblem"
                  width={900}
                  height={1350}
                  className="animate-kenburns aspect-[4/5] w-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-abyss/90 to-transparent p-6 pt-16">
                  <p className="font-cinzel text-[10px] font-semibold tracking-[0.3em] text-gold-pale uppercase">The Crescent</p>
                  <p className="mt-1.5 font-serif text-lg text-ivory/90 italic">Quiet, constant, and present after hours.</p>
                </div>
              </div>
            </MaskReveal>
          </div>
        </div>
      </section>

      {/* Philosophy / beliefs */}
      <section className="border-y border-line bg-surface px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="beliefs-heading">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="What We Believe"
            title={
              <>
                Principles we <span className="text-gold-gradient">build by.</span>
              </>
            }
            description="Six beliefs that show up in every website, campaign and automation we ship."
          />
          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {BELIEFS.map((belief, i) => (
              <Reveal key={belief.title} delay={(i % 3) * 110}>
                <article className="group h-full rounded-[var(--radius-card)] border border-line bg-ivory p-7 transition-all duration-500 hover:-translate-y-1 hover:border-gold/50 hover:shadow-lift">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-abyss to-royal text-gold-pale transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
                    <belief.icon className="h-6 w-6" aria-hidden />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold text-ink">{belief.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{belief.detail}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="mesh-dark noise-overlay relative overflow-hidden px-4 py-20 text-ivory sm:px-6 md:px-10 md:py-28" aria-labelledby="capabilities-heading">
        <div aria-hidden className="pointer-events-none absolute top-0 left-1/3 h-72 w-[36rem] rounded-full bg-royal/25 blur-3xl" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <SectionHeading
            dark
            eyebrow="Capabilities"
            title={
              <>
                Four departments, <span className="text-champagne-gradient">{capabilityCount} ways to help.</span>
              </>
            }
            description="Most engagements blend departments: a website from Digital, the content rhythm from Creative, and the automation that ties them together."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {DEPARTMENTS.map((dept, i) => (
              <Reveal key={dept.slug} delay={(i % 2) * 120}>
                <Link href={`/services/${dept.slug}`} className="glass-dark group block rounded-[var(--radius-card)] p-7 transition-all duration-500 hover:-translate-y-1 hover:border-gold-pale/40 sm:p-8" aria-label={`Explore ${dept.name}`}>
                  <div className="flex items-start justify-between">
                    <h3 className="font-display text-2xl font-bold tracking-[0.04em] uppercase">{dept.name.replace("LUNA ", "Luna ")}</h3>
                    <span className="font-mono text-sm text-gold-pale/80">{dept.index}</span>
                  </div>
                  <p className={cn("mt-1 font-cinzel text-[11px] tracking-[0.26em] uppercase", ACCENT_TEXT_DARK[dept.accent] ?? "text-gold-pale/90")}>{dept.title}</p>
                  <p className="mt-3.5 text-[15px] leading-relaxed text-ivory/70">{dept.strapline}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.22em] text-gold-pale uppercase">
                    Explore Department <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="team-heading">
        <div className="mx-auto max-w-7xl">
          <TeamSection members={TEAM} />
        </div>
      </section>

      {/* Working approach */}
      <section className="mesh-light border-t border-line px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-labelledby="approach-heading">
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="How We Work"
            title={
              <>
                A calm approach, <span className="text-gold-gradient">serious craft.</span>
              </>
            }
            description="No chaos, no disappearing acts. A clear sequence, honest milestones, and collaboration at the points where your eye matters most."
          />
          <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {APPROACH.map((step, i) => (
              <Reveal key={step.step} delay={i * 110}>
                <li className="relative h-full rounded-[var(--radius-card)] glass-frosted p-7 shadow-lift">
                  <span aria-hidden className="font-display text-5xl font-bold text-gold/25">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-3 flex items-center gap-2 font-display text-xl font-bold text-ink uppercase">
                    <Target className="h-5 w-5 text-crimson" aria-hidden /> {step.step}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-soft">{step.detail}</p>
                </li>
              </Reveal>
            ))}
          </ol>
          <Reveal className="mt-12 text-center">
            <Link href="/process" className="group inline-flex items-center gap-3 font-cinzel text-[12px] font-bold tracking-[0.26em] text-ink uppercase transition-colors hover:text-crimson">
              Read our full process <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
