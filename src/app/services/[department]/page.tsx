import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { DEPT_LUNAR_IMAGES, DEPT_FEATURE_IMAGES } from "@/lib/lunar";
import Image from "next/image";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { departments as departmentsRepo } from "@/lib/repositories";
import { cn } from "@/lib/utils";

interface Params {
  params: Promise<{ department: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  const all = await departmentsRepo.list();
  return all.map((d) => ({ department: d.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { department: slug } = await params;
  const dept = await departmentsRepo.getBySlug(slug);
  if (!dept) return {};
  return buildMetadata({
    title: `${dept.name.replace("LUNA ", "Luna ")} — ${dept.title}`,
    description: dept.strapline,
    path: `/services/${dept.slug}`,
  });
}

const ACCENT_CHIP: Record<string, string> = {
  gold: "bg-gold/15 text-[#7c5410] group-hover:bg-gold/25",
  violet: "bg-royal/12 text-royal group-hover:bg-royal/20",
  crimson: "bg-crimson/12 text-crimson group-hover:bg-crimson/20",
  electric: "bg-electric/12 text-electric group-hover:bg-electric/20",
};

const ACCENT_HOVER_BORDER: Record<string, string> = {
  gold: "hover:border-gold/70",
  violet: "hover:border-royal/60",
  crimson: "hover:border-crimson/60",
  electric: "hover:border-electric/60",
};

const ACCENT_HOVER_TEXT: Record<string, string> = {
  gold: "group-hover:text-[#8a5f14]",
  violet: "group-hover:text-royal",
  crimson: "group-hover:text-crimson",
  electric: "group-hover:text-electric",
};

const ACCENT_SOFT: Record<string, string> = {
  gold: "bg-gold/15 text-[#7c5410]",
  violet: "bg-royal/12 text-royal",
  crimson: "bg-crimson/12 text-crimson",
  electric: "bg-electric/12 text-electric",
};

export default async function DepartmentPage({ params }: Params) {
  const { department: slug } = await params;
  const dept = await departmentsRepo.getBySlug(slug);
  if (!dept) notFound();

  const allDepts = await departmentsRepo.list();
  const siblings = allDepts.filter((d) => d.slug !== dept.slug);

  return (
    <>
      <PageHero
        accent={dept.accent}
        image={DEPT_LUNAR_IMAGES[dept.slug]}
        eyebrow={`${dept.index} — ${dept.name}`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Services", href: "/services" }, { label: dept.name.replace("LUNA ", "Luna ") }]}
        title={
          <>
            {dept.name.replace("LUNA ", "Luna ")}: <span className="text-champagne-gradient">{dept.title}</span>
          </>
        }
        description={dept.description}
      />

      {DEPT_FEATURE_IMAGES[dept.slug] && (
        <section className="mesh-light px-4 pt-14 sm:px-6 md:px-10 md:pt-20" aria-label={`${dept.name} in practice`}>
          <div className="mx-auto max-w-7xl">
            <Reveal>
              <figure className="overflow-hidden rounded-[1.5rem] shadow-lift ring-1 ring-line-light/70">
                <div className={cn("relative w-full", DEPT_FEATURE_IMAGES[dept.slug].portrait ? "aspect-[4/3] sm:aspect-[16/8]" : "aspect-[16/10] sm:aspect-[16/7]")}>
                  <Image
                    src={DEPT_FEATURE_IMAGES[dept.slug].src}
                    alt={DEPT_FEATURE_IMAGES[dept.slug].alt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1280px"
                    className="object-cover object-center"
                  />
                </div>
                <figcaption className="border-t border-line-light bg-abyss-2 px-6 py-4 text-sm leading-relaxed text-ivory/75">
                  {DEPT_FEATURE_IMAGES[dept.slug].caption}
                </figcaption>
              </figure>
            </Reveal>
          </div>
        </section>
      )}

      <section className="mesh-light px-4 py-20 sm:px-6 md:px-10 md:py-24" aria-label={`${dept.name} capabilities`}>
        <div className="mx-auto max-w-7xl">
          <SectionHeading
            eyebrow="Capabilities"
            title={
              <>
                {dept.capabilities.length} services, <span className="text-gold-gradient">one standard.</span>
              </>
            }
            description="Each service below is scoped properly during Discovery. Select any capability to see exactly what it includes."
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dept.capabilities.map((cap, i) => (
              <Reveal key={cap.slug} delay={(i % 3) * 100}>
                <Link
                  href={`/services/${dept.slug}/${cap.slug}`}
                  className={cn("group flex h-full flex-col rounded-[var(--radius-card)] glass-frosted p-7 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lift", ACCENT_HOVER_BORDER[dept.accent])}
                  aria-label={`Learn more about ${cap.title}`}
                >
                  <span className={cn("inline-flex w-fit rounded-full px-3 py-1.5 font-cinzel text-[9px] font-bold tracking-[0.2em] uppercase transition-colors", ACCENT_CHIP[dept.accent])}>
                    {dept.name}
                  </span>
                  <h2 className={cn("mt-4 font-display text-[1.3rem] leading-snug font-bold text-ink transition-colors", ACCENT_HOVER_TEXT[dept.accent])}>{cap.title}</h2>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-ink-soft">{cap.summary}</p>
                  <span className="mt-6 inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">
                    View Service <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>

          <Reveal delay={100}>
            <div className="mt-14 grid gap-5 rounded-[1.5rem] glass-frosted p-8 shadow-lift sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <h2 className="font-display text-2xl font-bold text-ink">How {dept.name.replace("LUNA ", "Luna ")} engagements begin</h2>
                <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">
                  Every capability starts with the same honest sequence: understand your business, scope the work, then build or manage it to a visible standard — with reporting you can verify.
                </p>
                <Link href="/process" className="group mt-5 inline-flex items-center gap-2 font-cinzel text-[12px] font-bold tracking-[0.22em] text-crimson uppercase">
                  See Our Process <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </Link>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7" aria-label="Engagement steps">
                {["Discovery conversation", "Itemised proposal & scope", "Design & build milestones", "Review rounds with you", "Launch checks", "Ongoing support & reporting"].map((step) => (
                  <li key={step} className="flex items-center gap-3 rounded-xl border border-line bg-ivory px-4 py-3.5 text-sm font-medium text-ink">
                      <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full", ACCENT_SOFT[dept.accent])}>
                      <Check className="h-4 w-4" aria-hidden />
                    </span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={80}>
            <nav aria-label="Other departments" className="mt-14">
              <h2 className="font-cinzel text-[11px] font-bold tracking-[0.3em] text-ink-faint uppercase">Explore other departments</h2>
              <div className="mt-4 flex flex-wrap gap-2.5">
                {siblings.map((s) => (
                  <Link
                    key={s.slug}
                    href={`/services/${s.slug}`}
                    className="group inline-flex items-center gap-2 rounded-full border border-ink/15 bg-surface px-5 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] text-ink uppercase transition-all hover:border-gold hover:-translate-y-0.5"
                  >
                    {s.name.replace("LUNA ", "Luna ")}
                    <ArrowUpRight className="h-3.5 w-3.5 text-gold transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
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
