import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, Compass, FileCheck2, Rocket, ShieldCheck, Swords } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { DEPT_LUNAR_IMAGES } from "@/lib/lunar";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { departments as departmentsRepo } from "@/lib/repositories";
import { cn } from "@/lib/utils";

interface Params {
  params: Promise<{ department: string; capability: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  const all = await departmentsRepo.listAllCapabilities();
  return all.map(({ department, capability }) => ({
    department: department.slug,
    capability: capability.slug,
  }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { department: dSlug, capability: cSlug } = await params;
  const found = await departmentsRepo.getCapability(dSlug, cSlug);
  if (!found) return {};
  return buildMetadata({
    title: `${found.capability.title} — ${found.department.name.replace("LUNA ", "Luna ")}`,
    description: found.capability.summary,
    path: `/services/${dSlug}/${cSlug}`,
  });
}

const STEPS = [
  { icon: Compass, title: "Discovery", detail: "We map your current setup, audience and constraints before proposing anything." },
  { icon: FileCheck2, title: "Scope", detail: "A clear, itemised plan: what is included, what it depends on, and how success will be visible." },
  { icon: Swords, title: "Build / Execute", detail: "The work itself — designed, produced or engineered in reviewable milestones." },
  { icon: Rocket, title: "Launch & Support", detail: "Checked go-live, handover, and ongoing care with plain-language reporting." },
];

export default async function CapabilityPage({ params }: Params) {
  const { department: dSlug, capability: cSlug } = await params;
  const found = await departmentsRepo.getCapability(dSlug, cSlug);
  if (!found) notFound();
  const { department, capability } = found;

  const related = department.capabilities.filter((c) => c.slug !== capability.slug).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: capability.title,
    description: capability.summary,
    provider: { "@type": "Organization", name: "Managed By Luna" },
    serviceType: capability.title,
    areaServed: "IN",
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        accent={department.accent}
        image={DEPT_LUNAR_IMAGES[department.slug]}
        eyebrow={`${department.name} — ${department.title}`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services" },
          { label: department.name.replace("LUNA ", "Luna "), href: `/services/${department.slug}` },
          { label: capability.title },
        ]}
        title={
          <>
            {capability.title.split(" ").slice(0, -1).join(" ")} <span className="text-champagne-gradient">{capability.title.split(" ").slice(-1)}</span>
          </>
        }
        description={capability.summary}
      />

      <section className="mesh-light px-4 py-20 sm:px-6 md:px-10 md:py-24" aria-label={`About ${capability.title}`}>
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="What It Involves"
                title={
                  <>
                    Scoped properly. <span className="text-gold-gradient">Built carefully.</span>
                  </>
                }
              />
              <Reveal delay={120}>
                <div className="mt-7 space-y-5 text-base leading-relaxed text-ink-soft sm:text-lg">
                  <p>
                    {capability.summary} At Managed By Luna, {capability.title.toLowerCase()} is never sold as a
                    standalone trick. It sits inside a considered system — your brand identity, your existing tools and
                    your customers’ habits — so the result strengthens everything around it.
                  </p>
                  <p>
                    We begin with Discovery: a focused look at your business, audience and current setup. From there we
                    propose an itemised scope with milestones you can review before committing. No guaranteed rankings,
                    viral moments or revenue promises — instead, disciplined work and reporting you can verify.
                  </p>
                </div>
              </Reveal>
              <Reveal delay={180}>
                <div className="mt-9 flex flex-wrap gap-3.5">
                  <Button href={`/contact?service=${encodeURIComponent(capability.title)}`} size="lg">
                    Enquire About This Service <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                  <Button href={`/services/${department.slug}`} variant="outline" size="lg">
                    All {department.name.replace("LUNA ", "Luna ")} Services
                  </Button>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <Reveal delay={140}>
                <div className="rounded-[1.5rem] glass-frosted p-8 shadow-lift">
                  <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-ink">
                    <ShieldCheck className="h-5.5 w-5.5 text-gold" aria-hidden /> What’s Included
                  </h2>
                  <ul className="mt-6 space-y-3.5">
                    {capability.deliverables.map((d) => (
                      <li key={d} className="flex items-start gap-3 text-[15px] text-ink-soft">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-[#7c5410]">
                          <Check className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        {d}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-7 border-t border-line pt-5 text-sm leading-relaxed text-ink-faint">
                    Final scope depends on your starting point. Discovery confirms exactly what applies — nothing is
                    padded, nothing is hidden.
                  </p>
                </div>
              </Reveal>
            </div>
          </div>

          <div className="mt-20">
            <SectionHeading
              eyebrow="How It Runs"
              title={
                <>
                  Four stages, <span className="text-gold-gradient">no surprises.</span>
                </>
              }
            />
            <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((step, i) => (
                <Reveal key={step.title} delay={i * 100}>
                  <li className="h-full rounded-[var(--radius-card)] glass-frosted p-7 shadow-lift">
                    <span className="relative inline-flex h-12 w-12 items-center justify-center rounded-xl bg-abyss text-gold-pale">
                      <step.icon className="h-6 w-6" aria-hidden />
                      <span aria-hidden className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-crimson font-mono text-[10px] font-bold text-white">
                        {i + 1}
                      </span>
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-ink">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.detail}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>

          <Reveal delay={80}>
            <nav aria-label={`Related ${department.name.replace("LUNA ", "Luna ")} services`} className="mt-20">
              <h2 className="font-cinzel text-[11px] font-bold tracking-[0.3em] text-ink-faint uppercase">Related services</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/services/${department.slug}/${rel.slug}`}
                    className={cn(
                      "group rounded-[var(--radius-card)] glass-frosted p-6 transition-all duration-500 hover:-translate-y-1 hover:border-gold/60 hover:shadow-lift",
                    )}
                  >
                    <h3 className="font-display text-lg font-bold text-ink transition-colors group-hover:text-crimson">{rel.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-soft">{rel.summary}</p>
                    <span className="mt-4 inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">
                      View Service <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                    </span>
                  </Link>
                ))}
              </div>
            </nav>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
