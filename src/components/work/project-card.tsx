import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * CSS-composed project cover: the studio's crescent artwork over an
 * abyss gradient tinted per project. No fabricated client screenshots.
 */
export function ProjectCover({ project, className, priority = false }: { project: Project; className?: string; priority?: boolean }) {
  return (
    <div className={cn("group/cover relative aspect-[16/10] w-full overflow-hidden bg-abyss", className)} aria-hidden>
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
      <span className="absolute top-4 left-4 rounded-full border border-ivory/20 bg-abyss/45 px-3 py-1.5 font-cinzel text-[9px] font-semibold tracking-[0.24em] text-ivory uppercase backdrop-blur-md">
        {project.categoryLabel}
      </span>
      <span className="absolute right-4 bottom-4 left-4 font-display text-[clamp(1.25rem,2.4vw,1.8rem)] font-bold tracking-[0.05em] text-ivory uppercase drop-shadow-[0_4px_18px_rgba(3,2,6,0.9)]">
        {project.title}
      </span>
    </div>
  );
}

export function ProjectCard({ project, index = 0 }: { project: Project; index?: number }) {
  return (
    <article
      className="group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-lift transition-all duration-500 ease-out hover:-translate-y-1.5 hover:shadow-[0_32px_70px_-28px_rgba(28,22,38,0.45)]"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <Link href={`/work/${project.slug}`} aria-label={`View case study: ${project.title}`} className="block">
        <ProjectCover project={project} priority={index < 2} />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <p className="font-cinzel text-[10px] font-semibold tracking-[0.3em] text-gold uppercase">
          {project.categoryLabel} · {project.industry}
        </p>
        <h3 className="mt-2.5 font-display text-[1.35rem] leading-tight font-bold tracking-[0.03em] text-ink uppercase">
          <Link href={`/work/${project.slug}`} className="transition-colors hover:text-crimson">
            {project.title}
          </Link>
        </h3>
        <p className="mt-2.5 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-soft">{project.description}</p>
        <div className="mt-5 flex items-center justify-between border-t border-line pt-4">
          <Link
            href={`/work/${project.slug}`}
            className="link-sweep font-cinzel text-[11px] font-bold tracking-[0.2em] text-ink uppercase transition-colors hover:text-crimson"
          >
            View Case Study
          </Link>
          <a
            href={project.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Visit the live ${project.title} website (opens in a new tab)`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 text-ink-soft transition-all duration-300 hover:border-gold hover:bg-gold/10 hover:text-ink"
          >
            <ArrowUpRight className="h-4.5 w-4.5" aria-hidden />
          </a>
        </div>
      </div>
    </article>
  );
}
