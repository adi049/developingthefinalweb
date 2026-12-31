"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, Search, SearchX } from "lucide-react";
import { ProjectCard } from "@/components/work/project-card";
import type { PortfolioCategory, Project } from "@/lib/types";
import { cn, EASE_LUNA } from "@/lib/utils";

type Filter = string; // "all" or a portfolio_categories.slug (database-driven)

/**
 * Portfolio gallery with category filters + search.
 * Data arrives from the repository layer — this component only renders.
 * Categories without verified public case studies yet show an honest
 * empty state instead of invented projects.
 */
export function ProjectGallery({
  allProjects,
  categories,
  showSearch = true,
}: {
  allProjects: Project[];
  /** Active portfolio categories from the database — admin-created ones appear automatically. */
  categories: PortfolioCategory[];
  showSearch?: boolean;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const reduce = useReducedMotion();

  const available = useMemo(() => new Set(allProjects.map((p) => p.categorySlug)), [allProjects]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProjects.filter((p) => {
      const inCategory = filter === "all" || p.categorySlug === filter;
      const inQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.industry.toLowerCase().includes(q);
      return inCategory && inQuery;
    });
  }, [allProjects, filter, query]);

  return (
    <div>
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
          {[{ slug: "all" as const, name: "All Work" }, ...categories].map((cat) => {
            const active = filter === cat.slug;
            const hasProjects = cat.slug === "all" || available.has(cat.slug);
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setFilter(cat.slug as Filter)}
                aria-pressed={active}
                className={cn(
                  "rounded-full border px-4.5 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] uppercase transition-all duration-300",
                  active
                    ? "border-transparent bg-abyss text-ivory shadow-glass-dark"
                    : "border-ink/15 bg-surface text-ink-soft hover:border-gold hover:text-ink",
                )}
              >
                {cat.name}
                {!hasProjects && <span className="sr-only"> — no published case studies yet</span>}
              </button>
            );
          })}
        </div>
        {showSearch && (
          <label className="relative block w-full max-w-xs">
            <span className="sr-only">Search projects</span>
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects…"
              className="h-11 w-full rounded-full border border-ink/15 bg-surface pr-4 pl-11 text-sm text-ink placeholder:text-ink-faint focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none"
            />
          </label>
        )}
      </div>

      <p className="mt-6 font-mono text-xs tracking-[0.18em] text-ink-faint uppercase" aria-live="polite">
        Showing {visible.length} of {allProjects.length} published projects
      </p>

      {visible.length > 0 ? (
        <motion.div layout={!reduce} className="mt-8 grid gap-7 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((project, i) => (
              <motion.div
                key={project.slug}
                layout={!reduce}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.55, delay: reduce ? 0 : i * 0.05, ease: EASE_LUNA }}
              >
                <ProjectCard project={project} index={i} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : (
        <div className="mt-8 rounded-[var(--radius-card)] border border-dashed border-ink/20 bg-surface px-6 py-16 text-center">
          <SearchX className="mx-auto h-8 w-8 text-gold" aria-hidden />
          <h3 className="mt-4 font-display text-xl font-bold text-ink">
            {query ? "No projects match that search" : "New case studies are being prepared"}
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
            {query
              ? "Try a different term, or browse the full collection above."
              : "This category is part of the studio's practice, but we publish only verified work. Explore the department to see how we approach it."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                setFilter("all");
                setQuery("");
              }}
              className="rounded-full border border-ink/20 px-5 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors hover:border-gold"
            >
              View All Work
            </button>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-full bg-abyss px-5 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] text-ivory uppercase"
            >
              Explore Services <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
