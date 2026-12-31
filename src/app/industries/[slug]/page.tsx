import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowRight, Check, Workflow } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { industries as industriesRepo } from "@/lib/repositories";

interface Params {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  const all = await industriesRepo.list();
  return all.map((i) => ({ slug: i.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const industry = await industriesRepo.getBySlug(slug);
  if (!industry) return {};
  return buildMetadata({
    title: `${industry.title} — Digital Solutions`,
    description: industry.summary,
    path: `/industries/${industry.slug}`,
  });
}

export default async function IndustryPage({ params }: Params) {
  const { slug } = await params;
  const industry = await industriesRepo.getBySlug(slug);
  if (!industry) notFound();

  const allIndustries = await industriesRepo.list();
  const others = allIndustries.filter((i) => i.slug !== industry.slug).slice(0, 3);

  return (
    <>
      <PageHero
        eyebrow="Industry Guide"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Industries", href: "/industries" }, { label: industry.shortTitle }]}
        title={industry.title}
        description={industry.summary}
      />

      <section className="mesh-light px-4 py-20 sm:px-6 md:px-10 md:py-24" aria-label={`Digital solutions for ${industry.title}`}>
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <SectionHeading
                eyebrow="The Challenges"
                title={
                  <>
                    What actually <span className="text-gold-gradient">goes wrong.</span>
                  </>
                }
              />
              <ul className="mt-8 space-y-4">
                {industry.challenges.map((challenge, i) => (
                  <Reveal key={challenge} delay={i * 90}>
                    <li className="flex items-start gap-3.5 rounded-2xl border border-line bg-surface p-5 shadow-lift">
                      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-crimson/10 text-crimson">
                        <AlertTriangle className="h-4 w-4" aria-hidden />
                      </span>
                      <span className="text-[15px] leading-relaxed text-ink-soft">{challenge}</span>
                    </li>
                  </Reveal>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Luna Solutions"
                title={
                  <>
                    How we’d <span className="text-gold-gradient">address them.</span>
                  </>
                }
                description="Typical, proven patterns — scoped to your business during Discovery. We describe approaches honestly and never imply a named client deployment without verification."
              />
              <div className="mt-8 space-y-5">
                {industry.solutions.map((solution, i) => (
                  <Reveal key={solution.title} delay={i * 100}>
                    <article className="group rounded-[var(--radius-card)] border border-line bg-surface p-7 shadow-lift transition-all duration-500 hover:-translate-y-1 hover:border-gold/60 sm:p-8">
                      <div className="flex items-start gap-4">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-bright to-[#8a5f14] font-display text-sm font-bold text-[#241a05]">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <div>
                          <h3 className="font-display text-xl font-bold text-ink">{solution.title}</h3>
                          <p className="mt-2 text-[15px] leading-relaxed text-ink-soft">{solution.detail}</p>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>

          <Reveal delay={80}>
            <div className="mt-16 rounded-[1.5rem] border border-line bg-surface p-8 shadow-lift sm:p-10">
              <h2 className="flex items-center gap-2.5 font-display text-2xl font-bold text-ink">
                <Workflow className="h-6 w-6 text-gold" aria-hidden /> An Example Workflow
              </h2>
              <ol className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-stretch" aria-label={`Example workflow for ${industry.shortTitle}`}>
                {industry.workflow.map((step, i) => (
                  <li key={step} className="relative flex-1">
                    <div className="h-full rounded-2xl border border-line bg-ivory p-5">
                      <span className="font-mono text-xs text-gold">{String(i + 1).padStart(2, "0")}</span>
                      <p className="mt-2 text-sm leading-relaxed font-medium text-ink">{step.replace(/\s*→$/, "")}</p>
                    </div>
                    {i < industry.workflow.length - 1 && (
                      <ArrowRight aria-hidden className="mx-auto my-1.5 h-4 w-4 rotate-90 text-gold lg:absolute lg:top-1/2 lg:-right-3 lg:my-0 lg:-translate-y-1/2 lg:rotate-0" />
                    )}
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          <div className="mt-16 grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="Recommended Starting Points"
                title={
                  <>
                    Services that <span className="text-gold-gradient">fit this world.</span>
                  </>
                }
              />
              <ul className="mt-8 grid gap-3.5 sm:grid-cols-2">
                {industry.recommendedServices.map((service, i) => (
                  <Reveal key={service.href} delay={i * 80}>
                    <li>
                      <Link
                        href={service.href}
                        className="group flex h-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-lift"
                      >
                        <span className="flex items-center gap-3">
                          <Check className="h-4.5 w-4.5 shrink-0 text-gold" aria-hidden />
                          <span className="text-[15px] font-medium text-ink">{service.label}</span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-ink-faint transition-all duration-300 group-hover:translate-x-1 group-hover:text-crimson" aria-hidden />
                      </Link>
                    </li>
                  </Reveal>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-5">
              <Reveal delay={120}>
                <div className="mesh-dark noise-overlay relative overflow-hidden rounded-[1.5rem] p-8 text-ivory sm:p-10">
                  <h2 className="relative font-display text-2xl leading-snug font-bold">
                    Sound like <span className="text-champagne-gradient">your business?</span>
                  </h2>
                  <p className="relative mt-3 text-[15px] leading-relaxed text-ivory/70">
                    Discovery takes one conversation. We’ll map your current setup and propose the smallest sensible
                    starting point — no pressure, no generic packages.
                  </p>
                  <Button href={`/contact?service=${encodeURIComponent(industry.title)}`} className="relative mt-7">
                    Discuss Your Business <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
              </Reveal>
            </div>
          </div>

          <nav aria-label="Other industry guides" className="mt-16">
            <h2 className="font-cinzel text-[11px] font-bold tracking-[0.3em] text-ink-faint uppercase">Other industries</h2>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {others.map((other) => (
                <Link
                  key={other.slug}
                  href={`/industries/${other.slug}`}
                  className="rounded-full border border-ink/15 bg-surface px-5 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] text-ink uppercase transition-all hover:-translate-y-0.5 hover:border-gold"
                >
                  {other.shortTitle}
                </Link>
              ))}
              <Link
                href="/industries"
                className="rounded-full bg-abyss px-5 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] text-ivory uppercase transition-all hover:-translate-y-0.5"
              >
                All Industries
              </Link>
            </div>
          </nav>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
