import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * CSS-composed project cover: the studio's crescent artwork over an
 * abyss gradient tinted per project. No fabricated client screenshots.
 * `fill` stretches the cover to its parent (bento mode).
 */
export function ProjectCover({
  project,
  className,
  priority = false,
  fill = false,
}: {
  project: Project;
  className?: string;
  priority?: boolean;
  fill?: boolean;
}) {
  return (
    <div className={cn("group/cover relative w-full overflow-hidden bg-abyss", !fill && "aspect-[16/10]", className)} aria-hidden>
      <div
        className="absolute inset-0 transition-transform duration-[1200ms] ease-out group-hover:scale-[1.05]"
        style={{
          background: `linear-gradient(135deg, hsl(${project.hue} 55% 14%) 0%, #030206 55%, hsl(${(project.hue + 40) % 360} 60% 10%) 100%)`,
        }}
      />
      <Image
        src={project.cover.src}
        alt=""
        width={900}
        height={1350}
        priority={priority}
        className="absolute top-1/2 -right-10 h-[130%] w-auto -translate-y-1/2 object-cover opacity-55 [mask-image:radial-gradient(closest-side,#000_60%,transparent)] transition-all duration-[1200ms] ease-out group-hover:scale-[1.06] group-hover:opacity-75"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-abyss/85 via-transparent to-abyss/20" />
    </div>
  );
}

/**
 * Bento project card: full-bleed cover with a floating liquid-glass
 * caption panel. The whole cover links to the case study; the external
 * live-site button sits above it (never nested anchors).
 */
export function ProjectCard({ project, index = 0, featured = false }: { project: Project; index?: number; featured?: boolean }) {
  return (
    <article
      className="group relative h-full min-h-[17rem] overflow-hidden rounded-[var(--radius-card)] border border-line-light bg-abyss shadow-lift transition-all duration-700 ease-out hover:-translate-y-1 hover:shadow-[0_36px_80px_-30px_rgba(3,2,6,0.75)] sm:min-h-[19rem]"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <Link href={`/work/${project.slug}`} aria-label={`View case study: ${project.title}`} className="absolute inset-0">
        <ProjectCover project={project} priority={index < 2} fill className="h-full" />
      </Link>

      {/* Top row: category badge + live-site button */}
      <span className="glass-dark absolute top-4 left-4 z-10 rounded-full px-3 py-1.5 font-mono text-[9px] font-medium tracking-[0.22em] text-ivory uppercase">
        {project.categoryLabel}
      </span>
      <a
        href={project.externalUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Visit the live ${project.title} website (opens in a new tab)`}
        className="glass-dark absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full text-ivory transition-all duration-300 hover:scale-110 hover:border-gold-pale/60"
      >
        <ArrowUpRight className="h-4.5 w-4.5" aria-hidden />
      </a>

      {/* Floating glass caption */}
      <div className="pointer-events-none absolute right-4 bottom-4 left-4 z-[5] sm:right-5 sm:bottom-5 sm:left-5">
        <div className="glass-liquid glass-interactive rounded-2xl p-5 text-ivory sm:p-6">
          <p className="font-mono text-[10px] font-medium tracking-[0.24em] text-gold-pale uppercase">
            {project.categoryLabel} · {project.industry}
          </p>
          <h3 className={cn("mt-2 font-display leading-[1.08] font-bold tracking-[-0.01em] text-balance", featured ? "text-[clamp(1.6rem,2.6vw,2.2rem)]" : "text-xl sm:text-[1.35rem]")}>
            {project.title}
          </h3>
          {featured && project.description && (
            <p className="mt-2.5 line-clamp-2 max-w-md text-sm leading-relaxed text-ivory/75">{project.description}</p>
          )}
          <span className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] font-medium tracking-[0.2em] text-ivory/85 uppercase">
            View Case Study
            <ArrowRight className="h-3.5 w-3.5 text-gold-pale transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </span>
        </div>
      </div>
    </article>
  );
}
