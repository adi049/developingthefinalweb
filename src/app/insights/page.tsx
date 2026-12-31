import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { readingTimeMinutes } from "@/lib/reading-time";
import { posts as postsRepo } from "@/lib/repositories";
import { PostFilter } from "@/components/sections/post-filter";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Insights — Notes on Digital, Automation, Creative & Growth",
  description:
    "Practical editorial from the Managed By Luna studio: websites, AI automation, content systems, local SEO and conversion — written from working practice, no hype.",
  path: "/insights",
});

export const revalidate = 60;

export default async function InsightsPage() {
  const [POSTS, CATEGORIES] = await Promise.all([postsRepo.list(), postsRepo.categories()]);
  const featured = POSTS.find((p) => p.featured) ?? POSTS[0];

  return (
    <>
      <PageHero
        eyebrow="Insights"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Insights" }]}
        title={
          <>
            Notes from the studio. <span className="text-champagne-gradient">No hype.</span>
          </>
        }
        description="Practical writing on websites, automation, creative systems and growth — drawn from how we actually work. Six opening essays to start the conversation."
      />

      <section className="mesh-light px-4 py-20 sm:px-6 md:px-10 md:py-24" aria-label="Featured article">
        <div className="mx-auto max-w-7xl">
          {featured && (
          <Reveal>
            <article className="group grid overflow-hidden rounded-[1.5rem] border border-line bg-surface shadow-lift lg:grid-cols-2">
              <div className="mesh-dark noise-overlay relative min-h-64 overflow-hidden p-8 text-ivory sm:p-10">
                <div aria-hidden className="animate-drift absolute -right-16 -bottom-16 h-72 w-72 rounded-full bg-royal/40 blur-3xl" />
                <div aria-hidden className="absolute top-0 left-0 h-48 w-48 rounded-full bg-crimson/30 blur-3xl" />
                <div className="relative flex h-full flex-col justify-between gap-16">
                  <span className="w-fit rounded-full border border-gold-pale/40 bg-abyss/40 px-4 py-1.5 font-cinzel text-[10px] font-bold tracking-[0.24em] text-gold-pale uppercase backdrop-blur">
                    Featured · {featured.category}
                  </span>
                  <p className="font-serif text-2xl leading-snug text-ivory/85 italic sm:text-[1.7rem]">
                    “Your website answers questions at 2 a.m. and never has a bad day.”
                  </p>
                </div>
              </div>
              <div className="flex flex-col p-8 sm:p-10">
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs tracking-[0.14em] text-ink-faint uppercase">
                  <time dateTime={featured.publishedAt}>{formatDate(featured.publishedAt)}</time>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="h-3.5 w-3.5" aria-hidden /> {readingTimeMinutes(featured)} min read
                  </span>
                </p>
                <h2 className="mt-4 font-display text-[clamp(1.6rem,3vw,2.3rem)] leading-tight font-bold text-balance text-ink">
                  <Link href={`/insights/${featured.slug}`} className="transition-colors hover:text-crimson">
                    {featured.title}
                  </Link>
                </h2>
                <p className="mt-4 flex-1 text-base leading-relaxed text-ink-soft">{featured.excerpt}</p>
                <div className="mt-7 flex items-center justify-between gap-4 border-t border-line pt-6">
                  <p className="font-cinzel text-[11px] font-semibold tracking-[0.22em] text-ink uppercase">
                    {featured.author}
                  </p>
                  <Link
                    href={`/insights/${featured.slug}`}
                    className="group/link inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.2em] text-crimson uppercase"
                    aria-label={`Read the featured article: ${featured.title}`}
                  >
                    Read Article <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/link:translate-x-1" aria-hidden />
                  </Link>
                </div>
              </div>
            </article>
          </Reveal>
          )}

          <div className="mt-14 md:mt-16">
            <PostFilter posts={POSTS} categories={CATEGORIES} />
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
