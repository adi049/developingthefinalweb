"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Clock3, Search, SearchX } from "lucide-react";
import { readingTimeMinutes } from "@/lib/reading-time";
import type { BlogCategory, BlogPost } from "@/lib/types";
import { cn, EASE_LUNA, formatDate } from "@/lib/utils";

/** Category-filtered + searchable article grid (brief: blog listing filters). */
export function PostFilter({ posts, categories }: { posts: BlogPost[]; categories: BlogCategory[] }) {
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const reduce = useReducedMotion();

  const categoryBySlug = useMemo(() => new Map(categories.map((c) => [c.slug, c.name])), [categories]);
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      const inCategory =
        category === "All" || p.categorySlug === category || p.category === categoryBySlug.get(category);
      const inQuery = !q || p.title.toLowerCase().includes(q) || p.excerpt.toLowerCase().includes(q);
      return inCategory && inQuery;
    });
  }, [posts, category, query, categoryBySlug]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter articles by category">
          {["All", ...categories.map((c) => c.slug)].map((catSlug) => { const cat = catSlug === "All" ? "All" : (categoryBySlug.get(catSlug) ?? catSlug); return (
            <button
              key={catSlug}
              type="button"
              onClick={() => setCategory(catSlug)}
              aria-pressed={category === catSlug}
              className={cn(
                "rounded-full border px-4.5 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] uppercase transition-all duration-300",
                category === catSlug
                  ? "border-transparent bg-abyss text-ivory shadow-glass-dark"
                  : "border-ink/15 bg-surface text-ink-soft hover:border-gold hover:text-ink",
              )}
            >
              {cat}
            </button>
          ); })}
        </div>
        <label className="relative block w-full max-w-xs">
          <span className="sr-only">Search articles</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles…"
            className="h-12 w-full rounded-full border border-white/60 bg-white/55 pr-4 pl-11 text-sm text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md placeholder:text-ink-faint transition-all hover:border-gold/50 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none"
          />
        </label>
      </div>

      <p className="mt-6 font-mono text-xs tracking-[0.18em] text-ink-faint uppercase" aria-live="polite">
        Showing {visible.length} of {posts.length} articles
      </p>

      {visible.length > 0 ? (
        <motion.div layout={!reduce} className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((post, i) => (
              <motion.article
                key={post.slug}
                layout={!reduce}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.5, delay: reduce ? 0 : i * 0.05, ease: EASE_LUNA }}
                className="group flex h-full flex-col rounded-[var(--radius-card)] glass-frosted p-7 transition-all duration-500 hover:-translate-y-1.5 hover:border-gold/60 hover:shadow-lift sm:p-8"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-gold/12 px-3 py-1.5 font-cinzel text-[9px] font-bold tracking-[0.2em] text-[#7c5410] uppercase">
                    {post.category}
                  </span>
                  <span className="font-mono text-[11px] text-ink-faint">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <h3 className="mt-5 font-display text-[1.35rem] leading-snug font-bold text-ink">
                  <Link href={`/insights/${post.slug}`} className="transition-colors hover:text-crimson">
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-soft">{post.excerpt}</p>
                <footer className="mt-6 flex items-center justify-between border-t border-line pt-5">
                  <div>
                    <p className="font-cinzel text-[11px] font-semibold tracking-[0.18em] text-ink uppercase">{post.author}</p>
                    <p className="mt-1 flex items-center gap-2 font-mono text-[11px] text-ink-faint">
                      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>·
                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="h-3 w-3" aria-hidden /> {readingTimeMinutes(post)} min
                      </span>
                    </p>
                  </div>
                  <Link
                    href={`/insights/${post.slug}`}
                    aria-label={`Read: ${post.title}`}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink transition-all duration-300 group-hover:border-gold group-hover:bg-gold/10"
                  >
                    <ArrowRight className="h-4.5 w-4.5 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
                  </Link>
                </footer>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="mt-8 rounded-[var(--radius-card)] border border-dashed border-ink/20 bg-surface px-6 py-14 text-center">
          <SearchX className="mx-auto h-8 w-8 text-gold" aria-hidden />
          <h3 className="mt-4 font-display text-xl font-bold text-ink">No articles match</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-ink-soft">Try another term or category — or browse everything.</p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setQuery("");
            }}
            className="mt-6 rounded-full bg-abyss px-6 py-3 font-cinzel text-[11px] font-bold tracking-[0.18em] text-ivory uppercase"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
