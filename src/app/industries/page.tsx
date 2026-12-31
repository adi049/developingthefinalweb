import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, Camera, GraduationCap, Sparkles, Stethoscope, UtensilsCrossed } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { industries } from "@/lib/repositories";

export const metadata: Metadata = buildMetadata({
  title: "Industries We Serve",
  description:
    "Tailored digital guidance for clinics, wellness & beauty, coaching & education, restaurants, photography businesses and general businesses — challenges, solutions and recommended services.",
  path: "/industries",
});

const ICONS = {
  "clinics-healthcare": Stethoscope,
  "wellness-beauty": Sparkles,
  "coaching-education": GraduationCap,
  "restaurants-hospitality": UtensilsCrossed,
  "photography-creative": Camera,
  "general-businesses": Briefcase,
} as const;

export const revalidate = 60;

export default async function IndustriesPage() {
  const INDUSTRIES = await industries.list();
  return (
    <>
      <PageHero
        eyebrow="Industries"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Industries" }]}
        title={
          <>
            Solutions shaped around <span className="text-champagne-gradient">your kind of business.</span>
          </>
        }
        description="Each industry page maps the real pressures you face — and the Luna systems that steadily relieve them. Guidance only: we never claim a solution is deployed for a named client unless verified."
      />
      <section className="mesh-light px-4 py-20 sm:px-6 md:px-10 md:py-24" aria-label="Industry guides">
        <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {INDUSTRIES.map((industry, i) => {
            const Icon = ICONS[industry.slug as keyof typeof ICONS] ?? Briefcase;
            return (
              <Reveal key={industry.slug} delay={(i % 3) * 110}>
                <Link
                  href={`/industries/${industry.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface p-8 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-lift"
                  aria-label={`Read the ${industry.title} guide`}
                >
                  <span aria-hidden className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-gold/12 opacity-0 blur-3xl transition-opacity duration-700 group-hover:opacity-100" />
                  <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-abyss text-gold-pale transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-3">
                    <Icon className="h-7 w-7" aria-hidden />
                  </span>
                  <h2 className="relative mt-6 font-display text-[1.45rem] leading-snug font-bold text-ink">{industry.title}</h2>
                  <p className="relative mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{industry.summary}</p>
                  <span className="relative mt-6 inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.22em] text-crimson uppercase">
                    Read the Guide <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
