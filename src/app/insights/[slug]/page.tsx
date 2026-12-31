import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { PageHero } from "@/components/sections/page-hero";
import { Reveal } from "@/components/motion/reveal";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { readingTimeMinutes } from "@/lib/reading-time";
import { posts as postsRepo } from "@/lib/repositories";
import { formatDate } from "@/lib/utils";

interface Params {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

export async function generateStaticParams() {
  const all = await postsRepo.list();
  return all.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const post = await postsRepo.getBySlug(slug);
  if (!post) return {};
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    path: `/insights/${post.slug}`,
    type: "article",
    publishedTime: post.publishedAt,
  });
}

/**
 * Renders the typed body model: plain = paragraph, `## ` = subheading,
 * `- ` groups become a styled list. Reading time derives from real content.
 */
function ArticleBody({ body }: { body: string[] }) {
  const nodes: React.ReactNode[] = [];
  let listBuffer: string[] = [];

  const flushList = (key: string) => {
    if (listBuffer.length === 0) return;
    nodes.push(
      <ul key={key} className="space-y-2.5 rounded-2xl border border-line bg-surface p-6 sm:p-7">
        {listBuffer.map((item) => (
          <li key={item} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink-soft sm:text-base">
            <span aria-hidden className="mt-[9px] h-2 w-2 shrink-0 rotate-45 bg-gradient-to-br from-gold-bright to-crimson" />
            {item}
          </li>
        ))}
      </ul>,
    );
    listBuffer = [];
  };

  body.forEach((block, i) => {
    if (block.startsWith("- ")) {
      listBuffer.push(block.slice(2));
      return;
    }
    flushList(`list-${i}`);
    if (block.startsWith("## ")) {
      nodes.push(
        <h2 key={i} className="pt-4 font-display text-[1.55rem] leading-snug font-bold text-ink sm:text-3xl">
          {block.slice(3)}
        </h2>,
      );
    } else {
      nodes.push(
        <p key={i} className="text-base leading-[1.85] text-ink-soft sm:text-lg sm:leading-[1.85]">
          {block}
        </p>,
      );
    }
  });
  flushList("list-end");
  return <div className="space-y-6">{nodes}</div>;
}

export default async function ArticlePage({ params }: Params) {
  const { slug } = await params;
  const post = await postsRepo.getBySlug(slug);
  if (!post) notFound();

  const related = await postsRepo.related(post, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt,
    author: { "@type": "Person", name: post.author },
    publisher: { "@type": "Organization", name: "Managed By Luna" },
    mainEntityOfPage: `https://managedbyluna.com/insights/${post.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PageHero
        eyebrow={post.category}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Insights", href: "/insights" }, { label: post.title }]}
        title={post.title}
        description={post.excerpt}
      />

      <article className="mesh-light px-4 py-16 sm:px-6 md:px-10 md:py-20" aria-label={post.title}>
        <div className="mx-auto max-w-3xl">
          <Reveal>
            <p className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-line pb-6 font-mono text-xs tracking-[0.14em] text-ink-faint uppercase">
              <span>
                By <span className="font-semibold text-ink">{post.author}</span> · Managed By Luna
              </span>
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              <span className="inline-flex items-center gap-1.5">
                <Clock3 className="h-3.5 w-3.5" aria-hidden /> {readingTimeMinutes(post)} min read
              </span>
            </p>
          </Reveal>
          <Reveal delay={100}>
            <div className="pt-10">
              <ArticleBody body={post.body} />
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="mt-14 rounded-[var(--radius-card)] border border-line bg-surface p-7 shadow-lift sm:p-9">
              <p className="font-serif text-xl leading-relaxed text-ink italic">
                Enjoyed this? We turn notes like these into working websites, automations and content systems.
              </p>
              <Link
                href="/contact"
                className="group mt-5 inline-flex items-center gap-2.5 font-cinzel text-[12px] font-bold tracking-[0.22em] text-crimson uppercase"
              >
                Talk to the Studio <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </div>

        <nav aria-label="Related articles" className="mx-auto mt-20 max-w-7xl">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-2xl font-bold text-ink">Continue reading</h2>
            <Link href="/insights" className="group inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.22em] text-ink uppercase transition-colors hover:text-crimson">
              <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" aria-hidden /> All Insights
            </Link>
          </div>
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {related.map((rel) => (
              <Link
                key={rel.slug}
                href={`/insights/${rel.slug}`}
                className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-surface p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-lift"
              >
                <span className="w-fit rounded-full bg-gold/12 px-3 py-1.5 font-cinzel text-[9px] font-bold tracking-[0.2em] text-[#7c5410] uppercase">{rel.category}</span>
                <h3 className="mt-4 flex-1 font-display text-xl leading-snug font-bold text-ink transition-colors group-hover:text-crimson">{rel.title}</h3>
                <span className="mt-5 inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase">
                  Read Next <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            ))}
          </div>
        </nav>
      </article>

      <CtaBand />
    </>
  );
}
