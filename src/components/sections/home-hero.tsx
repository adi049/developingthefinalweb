"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ChevronDown, Phone } from "lucide-react";
import { LiquidButton } from "@/components/glass/liquid-button";
import { GlassBadge } from "@/components/glass/glass-badge";
import { FloatingGlassElement } from "@/components/glass/floating-glass";
import { LiquidCrescent } from "@/components/three/liquid-crescent";
import { siteConfig } from "@/config/site";
import { EASE_LUNA } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const DEPARTMENTS_CHIPS = ["Luna Digital", "Luna Automate", "Luna Creative", "Luna Growth"];

/** Deterministic starfield positions (no hydration randomness). */
const STARS = [
  [8, 18], [22, 8], [35, 26], [52, 12], [68, 20], [82, 9], [90, 28],
  [14, 42], [44, 8], [60, 34], [76, 44], [28, 58], [92, 52], [5, 68],
  [48, 62], [70, 70], [18, 82], [86, 80], [38, 88], [58, 84],
] as const;

/**
 * Luna Liquid Experience hero — layered depth composition:
 * atmospheric mesh → water-distorted ambient blob → 3D glass crescent
 * (with brand artwork fallback) → floating glass orbs → editorial copy.
 * The WebGL layer is desktop-gated inside <LiquidCrescent/>; smaller
 * screens get the artwork wash + CSS glass, deliberately composed.
 */
export function HomeHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !sectionRef.current || !artRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(artRef.current, {
        yPercent: 12,
        rotate: 1.5,
        ease: "none",
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reduce]);

  const rise = (delay: number) => ({
    initial: reduce ? undefined : { opacity: 0, y: 34 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.95, delay, ease: EASE_LUNA },
  });

  return (
    <section ref={sectionRef} className="mesh-dark noise-overlay relative overflow-hidden text-ivory" aria-label="Introduction">
      {/* Ambient nebulas */}
      <div aria-hidden className="animate-drift pointer-events-none absolute -top-32 -left-40 h-[30rem] w-[30rem] rounded-full bg-crimson/25 blur-3xl" />
      <div aria-hidden className="animate-drift pointer-events-none absolute top-1/4 -right-40 h-[34rem] w-[34rem] rounded-full bg-royal/35 blur-3xl [animation-delay:-6s]" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-[36rem] rounded-full bg-electric/15 blur-3xl" />
      {/* Water-distorted liquid blob behind the sculpture (decorative only) */}
      <div aria-hidden className="pointer-events-none absolute top-[16%] right-[6%] hidden lg:block">
        <div className="liquid-distort-soft animate-blob h-[24rem] w-[24rem] bg-gradient-to-br from-royal/35 via-crimson/25 to-gold/25 blur-2xl" />
      </div>
      {/* Starfield */}
      <div aria-hidden className="absolute inset-0">
        {STARS.map(([x, y], i) => (
          <span
            key={i}
            className="animate-twinkle absolute h-[3px] w-[3px] rounded-full bg-white"
            style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${(i % 7) * 0.5}s`, opacity: 0.7 }}
          />
        ))}
      </div>

      {/* 3D glass crescent (desktop) with brand artwork fallback */}
      <div ref={artRef} className="pointer-events-none absolute inset-y-0 right-0 hidden w-[62%] md:block lg:w-[56%]">
        <LiquidCrescent />
      </div>
      {/* Mobile / tablet artwork wash — deliberately rich without WebGL:
          brand artwork under a colour wash, an animated liquid blob and
          floating glass, all CSS/transform-only. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 md:hidden">
        <Image src={siteConfig.crescentArtwork} alt="" width={900} height={1350} priority className="h-full w-full object-cover opacity-45 [mask-image:linear-gradient(180deg,#000_35%,transparent_88%)]" />
        <div className="absolute inset-0 bg-gradient-to-br from-electric/25 via-transparent to-crimson/20" />
        <div className="animate-blob absolute top-[10%] right-[-18%] h-64 w-64 rounded-full bg-gradient-to-br from-royal/50 via-crimson/35 to-gold/30 blur-2xl" />
        <div className="animate-drift absolute bottom-[16%] left-[-22%] h-56 w-56 rounded-full bg-electric/25 blur-3xl" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-abyss/75 via-abyss/30 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-abyss to-transparent" />

      {/* Floating glass depth accents (mobile pair, smaller) */}
      <FloatingGlassElement shape="orb" tint="electric" className="top-[13%] right-[10%] h-10 w-10 md:hidden" delay="0.6s" />
      <FloatingGlassElement shape="ring" className="top-[30%] right-[4%] h-12 w-12 md:hidden" delay="1.7s" />
      {/* Floating glass depth accents (desktop) */}
      <FloatingGlassElement shape="orb" tint="gold" className="top-[22%] right-[38%] hidden h-16 w-16 lg:block" delay="0.8s" />
      <FloatingGlassElement shape="shard" tint="electric" className="top-[62%] right-[9%] hidden h-20 w-20 lg:block" delay="2.1s" />
      <FloatingGlassElement shape="ring" className="top-[14%] right-[16%] hidden h-24 w-24 lg:block" delay="1.3s" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-4 pt-36 pb-24 sm:px-6 md:px-10">
        <motion.p {...rise(0.1)} className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] font-medium tracking-[0.32em] text-gold-pale uppercase">
          <span>Managed By Luna</span>
          <span aria-hidden className="h-px w-12 bg-gradient-to-r from-gold-pale/70 to-transparent" />
          <span className="text-ivory/60 normal-case tracking-[0.08em]">{siteConfig.tagline}</span>
        </motion.p>

        <motion.h1 {...rise(0.22)} className="mt-7 max-w-3xl font-display text-[clamp(2.7rem,7.2vw,5.4rem)] leading-[1.02] font-extrabold tracking-[-0.02em] text-balance">
          Digital presence. Intelligent systems.{" "}
          <span className="text-iridescent-gradient">Creative growth.</span>
        </motion.h1>

        <motion.p {...rise(0.36)} className="mt-6 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg">
          We bring technology, intelligent automation, creative execution and digital strategy together to help ambitious businesses build what comes next.
        </motion.p>

        <motion.div {...rise(0.5)} className="mt-10 flex flex-wrap items-center gap-3.5">
          <LiquidButton href="/work" variant="gold" size="lg" magnetic>
            Explore Our Work
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/lbtn:translate-x-1" aria-hidden />
          </LiquidButton>
          <LiquidButton href="/contact" variant="crystal" size="lg">
            Start a Project
          </LiquidButton>
          <a
            href={`tel:${siteConfig.contact.phoneTel}`}
            className="inline-flex items-center gap-2 px-2 py-3 font-mono text-xs tracking-[0.14em] text-ivory/75 uppercase transition-colors hover:text-gold-pale"
            aria-label={`Call Managed By Luna at ${siteConfig.contact.phoneDisplay}`}
          >
            <Phone className="h-4 w-4 text-gold-pale" aria-hidden /> {siteConfig.contact.phoneDisplay}
          </a>
        </motion.div>

        <motion.ul {...rise(0.64)} className="mt-12 flex flex-wrap gap-2.5" aria-label="Our four departments">
          {DEPARTMENTS_CHIPS.map((chip) => (
            <li key={chip}>
              <GlassBadge variant="liquid" className="px-4.5 py-2 text-ivory/90">
                {chip}
              </GlassBadge>
            </li>
          ))}
        </motion.ul>
      </div>

      <motion.a
        href="#what-we-do"
        {...rise(0.85)}
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 font-mono text-[9px] tracking-[0.3em] text-ivory/55 uppercase transition-colors hover:text-gold-pale"
        aria-label="Scroll to discover what we do"
      >
        Discover
        <ChevronDown className="animate-float h-4.5 w-4.5" aria-hidden />
      </motion.a>
    </section>
  );
}
