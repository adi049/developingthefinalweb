import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Reveal, MaskReveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import type { TeamMember } from "@/lib/types";
import { cn } from "@/lib/utils";

const ACCENTS = ["from-royal/25 via-transparent to-crimson/25", "from-crimson/25 via-transparent to-gold/20", "from-gold/25 via-transparent to-royal/25"];

/** Premium portrait presentation — verified people, real portraits, CSS grade only. */
export function TeamSection({ members, heading = true }: { members: TeamMember[]; heading?: boolean }) {
  return (
    <div>
      {heading && (
        <SectionHeading
          eyebrow="The People"
          title={
            <>
              One identity. <span className="text-gold-gradient">Multiple strengths.</span>
            </>
          }
          description="Managed By Luna is a small creative system: development, strategy and visual craft under one name. These are the people behind the work."
        />
      )}
      <div className="mt-14 grid gap-10 md:mt-16 lg:grid-cols-3 lg:gap-8">
        {members.map((member, i) => (
          <article key={member.slug} id={member.slug} className={cn("group relative scroll-mt-32", i === 1 && "lg:mt-12")}>
            <Reveal delay={i * 120}>
              <div className={cn("absolute -inset-3 rounded-[1.8rem] bg-gradient-to-br blur-xl transition-opacity duration-700 group-hover:opacity-100", ACCENTS[i % ACCENTS.length], "opacity-60")} aria-hidden />
              <div className="relative">
                <MaskReveal delay={i * 100}>
                  <div className="glass-frosted relative rounded-[1.6rem] p-2 shadow-lift transition-transform duration-700 group-hover:-translate-y-1.5">
                    <div className="portrait-grade relative aspect-[4/5] overflow-hidden rounded-[1.25rem] bg-abyss-2">
                      <Image
                        src={member.photo.src}
                        alt={member.photo.alt}
                        width={900}
                        height={1125}
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-[1.04]"
                        style={{ objectPosition: member.objectPosition }}
                        sizes="(max-width: 1024px) 100vw, 33vw"
                      />
                      <span className="absolute top-4 left-4 z-10 font-mono text-[10px] tracking-[0.3em] text-white/85 uppercase">
                        {String(i + 1).padStart(2, "0")} / {member.epithet.replace("The ", "")}
                      </span>
                      <span className="absolute right-4 bottom-4 left-4 z-10 flex items-end justify-between">
                        <span className="glass-liquid rounded-full px-3.5 py-1.5 font-mono text-[10px] font-medium tracking-[0.18em] text-ivory uppercase">
                          {member.roles.join(" · ")}
                        </span>
                      </span>
                    </div>
                  </div>
                </MaskReveal>
                <div className="px-1 pt-6">
                  <p className="font-mono text-[10px] font-medium tracking-[0.3em] text-gold uppercase">{member.epithet}</p>
                  <h3 className="mt-2 font-display text-3xl font-extrabold tracking-[-0.015em] text-ink">{member.displayName}</h3>
                  <p className="mt-1.5 font-mono text-[11px] tracking-[0.18em] text-ink-faint uppercase">{member.credentialLine}</p>
                  <p className="mt-4 font-serif text-[17px] leading-relaxed text-ink-soft">{member.bio}</p>
                  <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${member.name} focus areas`}>
                    {member.focus.map((f) => (
                      <li key={f} className="glass-frosted rounded-full px-3 py-1.5 font-mono text-[10px] font-medium tracking-[0.08em] text-ink-soft uppercase transition-colors group-hover:border-gold/40">
                        {f}
                      </li>
                    ))}
                  </ul>
                  {member.stack && (
                    <p className="mt-4 font-mono text-xs leading-relaxed text-ink-faint">{member.stack.join("  ·  ")}</p>
                  )}
                </div>
              </div>
            </Reveal>
          </article>
        ))}
      </div>
      <Reveal delay={150}>
        <div className="mt-12">
          <Link href="/about" className="group inline-flex items-center gap-3 font-mono text-[12px] font-medium tracking-[0.22em] text-ink uppercase transition-colors hover:text-crimson">
            More about the studio <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            <span aria-hidden className="sr-only">Meet the team on the About page</span>
            <ArrowUpRight className="sr-only" aria-hidden />
          </Link>
        </div>
      </Reveal>
    </div>
  );
}
