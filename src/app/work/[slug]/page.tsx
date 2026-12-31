import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, Globe } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { ProjectCover } from "@/components/work/project-card";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { Button } from "@/components/ui/button";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { projects as projectsRepo } from "@/lib/repositories";

interface Params {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  const all = await projectsRepo.list();
  return all.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = await projectsRepo.getBySlug(slug);
  if (!project) return {};
  return buildMetadata({
    title: `${project.title} — Case Study`,
    description: project.description,
    path: `/work/${project.slug}`,
    image: project.cover?.src,
  });
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = await projectsRepo.getBySlug(slug);
  if (!project) notFound();

  const allProjects = await projectsRepo.list();
  const others = allProjects.filter((p) => p.slug !== project.slug).slice(0, 3);
  const host = (() => {
    try {
      return new URL(project.externalUrl).hostname.replace(/^www\./, "");
    } catch {
      return project.externalUrl;
    }
  })();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    url: project.externalUrl,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        eyebrow={`${project.categoryLabel} · ${project.industry}`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Our Work", href: "/work" }, { label: project.title }]}
        title={project.title}
        description={project.description}
      />

      <section className="mesh-light px-4 py-16 sm:px-6 md:px-10 md:py-20" aria-label={`Case study: ${project.title}`}>
        <div className="mx-auto max-w-7xl">
          <Reveal>
            <div className="glass-frosted rounded-[1.75rem] p-2 shadow-lift">
              <div className="overflow-hidden rounded-[1.4rem]">
                <ProjectCover project={project} priority className="aspect-[16/9] sm:aspect-[16/8]" />
              </div>
            </div>
          </Reveal>


          {project.media && project.media.length > 0 && (
            <div className="mt-14">
              <SectionHeading
                eyebrow="Project Media"
                title={
                  <>
                    Inside the <span className="text-gold-gradient">project.</span>
                  </>
                }
              />
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {project.media.map((item, i) => (
                  <Reveal key={i} delay={(i % 3) * 90}>
                    <figure className="glass-frosted group overflow-hidden rounded-[var(--radius-card)] p-2 shadow-lift">
                      {item.media.kind === "video" ? (
                        <video
                          src={item.media.src}
                          controls
                          playsInline
                          preload="metadata"
                          poster={project.cover.src}
                          className="aspect-[16/10] w-full object-cover"
                          aria-label={item.alt}
                        />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded media may live on any configured storage host
                        <img
                          src={item.media.src}
                          alt={item.alt}
                          loading="lazy"
                          className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      )}
                      {(item.caption ?? item.media.caption) && (
                        <figcaption className="px-3 pt-3 pb-2 text-sm text-ink-soft">
                          {item.caption ?? item.media.caption}
                        </figcaption>
                      )}
                    </figure>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          <div className="mt-12 grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow="The Project"
                title={
                  <>
                    A live website for <span className="text-gold-gradient">{project.title.charAt(0) + project.title.slice(1).toLowerCase()}</span>.
                  </>
                }
              />
              <Reveal delay={120}>
                <div className="mt-6 space-y-5 text-base leading-relaxed text-ink-soft sm:text-lg">
                  <p>{project.description}</p>
                  <p>
                    The commission sits in our {project.categoryLabel.toLowerCase()} practice for the {project.industry.toLowerCase()}{" "}
                    sector — designed around the identity of the business, built responsively, and presented here exactly as
                    published. We share scope and craft, not invented outcomes: the live site is the proof, and you are
                    invited to visit it.
                  </p>
                  <p>
                    If you operate in a similar world — {project.industry.toLowerCase()} — the same ingredients apply:
                    identity-led design, a structure your customers can navigate in seconds, and enquiry paths that
                    respect how people actually behave on their phones.
                  </p>
                </div>
              </Reveal>
              <Reveal delay={180}>
                <div className="mt-9 flex flex-wrap gap-3.5">
                  <Button href={project.externalUrl} external size="lg">
                    <Globe className="h-4 w-4" aria-hidden /> Visit Live Website
                  </Button>
                  <Button href={`/contact?service=${encodeURIComponent(project.categoryLabel)}`} variant="outline" size="lg">
                    Start a Similar Project <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </div>
                <p className="mt-4 font-mono text-xs break-all text-ink-faint">{host}</p>
              </Reveal>
            </div>

            <div className="lg:col-span-5">
              <Reveal delay={140}>
                <aside className="glass-frosted rounded-[1.75rem] p-8 shadow-lift" aria-label="Project scope">
                  <h2 className="font-display text-xl font-extrabold tracking-[-0.01em] text-ink">Scope of Work</h2>
                  <ul className="mt-6 space-y-3.5">
                    {project.scope.map((s) => (
                      <li key={s} className="flex items-start gap-3 text-[15px] text-ink-soft">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gold/15 text-[#7c5410]">
                          <Check className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        {s}
                      </li>
                    ))}
                  </ul>
                  <dl className="mt-8 space-y-3 border-t border-line pt-6 text-sm">
                    <div className="flex justify-between gap-4">
                      <dt className="font-mono text-[11px] font-medium tracking-[0.18em] text-ink-faint uppercase">Category</dt>
                      <dd className="text-right font-medium text-ink">{project.categoryLabel}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-mono text-[11px] font-medium tracking-[0.18em] text-ink-faint uppercase">Industry</dt>
                      <dd className="text-right font-medium text-ink">{project.industry}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-mono text-[11px] font-medium tracking-[0.18em] text-ink-faint uppercase">Status</dt>
                      <dd className="text-right font-medium text-ink">Live</dd>
                    </div>
                  </dl>
                </aside>
              </Reveal>
            </div>
          </div>

          <nav aria-label="More projects" className="mt-20">
            <h2 className="font-mono text-[11px] font-medium tracking-[0.28em] text-ink-faint uppercase">More from the portfolio</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {others.map((other) => (
                <Link
                  key={other.slug}
                  href={`/work/${other.slug}`}
                  className="glass-frosted group flex items-center justify-between gap-3 rounded-2xl px-5 py-4 transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-lift"
                >
                  <span>
                    <span className="block font-display text-base font-bold text-ink">{other.title}</span>
                    <span className="block text-xs text-ink-faint">{other.categoryLabel}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-gold transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                </Link>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Link href="/work" className="group inline-flex items-center gap-2.5 font-mono text-[12px] font-medium tracking-[0.2em] text-ink uppercase transition-colors hover:text-crimson">
                View All Work <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
          </nav>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
