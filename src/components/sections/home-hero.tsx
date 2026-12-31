"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ChevronDown, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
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

export function HomeHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || !sectionRef.current || !artRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(artRef.current, {
        yPercent: 14,
        rotate: 2,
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
    transition: { duration: 0.9, delay, ease: EASE_LUNA },
  });

  return (
    <section ref={sectionRef} className="mesh-dark noise-overlay relative overflow-hidden text-ivory" aria-label="Introduction">
      {/* Ambient nebulas */}
      <div aria-hidden className="animate-drift pointer-events-none absolute -top-32 -left-40 h-[30rem] w-[30rem] rounded-full bg-crimson/25 blur-3xl" />
      <div aria-hidden className="animate-drift pointer-events-none absolute top-1/4 -right-40 h-[34rem] w-[34rem] rounded-full bg-royal/35 blur-3xl [animation-delay:-6s]" />
      <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/3 h-72 w-[36rem] rounded-full bg-electric/15 blur-3xl" />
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

      {/* Crescent artwork — brand artifact, parallax via GSAP ScrollTrigger */}
      <div ref={artRef} aria-hidden className="pointer-events-none absolute inset-y-0 right-0 hidden w-[62%] md:block lg:w-[55%]">
        <Image
          src={siteConfig.crescentArtwork}
          alt=""
          width={900}
          height={1350}
          priority
          className="h-full w-full object-cover object-center opacity-80 [mask-image:linear-gradient(90deg,transparent,#000_38%),radial-gradient(closest-side,#000_72%,transparent)] [mask-composite:intersect]"
        />
      </div>
      {/* Mobile artwork wash */}
      <div aria-hidden className="pointer-events-none absolute inset-0 md:hidden">
        <Image src={siteConfig.crescentArtwork} alt="" width={900} height={1350} priority className="h-full w-full object-cover opacity-30 [mask-image:linear-gradient(180deg,#000_30%,transparent_85%)]" />
      </div>
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-abyss/70 via-abyss/25 to-transparent" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-center px-4 pt-28 pb-24 sm:px-6 md:px-10">
        <motion.p {...rise(0.1)} className="flex flex-wrap items-center gap-x-4 gap-y-2 font-cinzel text-[11px] font-semibold tracking-[0.38em] text-gold-pale uppercase">
          <span>Managed By Luna</span>
          <span aria-hidden className="h-px w-12 bg-gradient-to-r from-gold-pale/70 to-transparent" />
          <span className="text-ivory/60">{siteConfig.tagline}</span>
        </motion.p>

        <motion.h1 {...rise(0.22)} className="mt-7 max-w-3xl font-display text-[clamp(2.6rem,7vw,5.2rem)] leading-[1.04] font-bold text-balance">
          We build digital experiences that{" "}
          <span className="text-champagne-gradient">move businesses forward.</span>
        </motion.h1>

        <motion.p {...rise(0.36)} className="mt-6 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg">
          From websites and intelligent automation to creative experiences and digital growth, we help businesses build what comes next.
        </motion.p>

        <motion.div {...rise(0.5)} className="mt-10 flex flex-wrap items-center gap-3.5">
          <Button href="/work" size="lg">
            Explore Our Work <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden />
          </Button>
          <Button href="/contact" variant="outlineLight" size="lg">
            Start a Project
          </Button>
          <a
            href={`tel:${siteConfig.contact.phoneTel}`}
            className="inline-flex items-center gap-2 px-2 py-3 font-cinzel text-xs font-semibold tracking-[0.18em] text-ivory/75 uppercase transition-colors hover:text-gold-pale"
            aria-label={`Call Managed By Luna at ${siteConfig.contact.phoneDisplay}`}
          >
            <Phone className="h-4 w-4 text-gold-pale" aria-hidden /> {siteConfig.contact.phoneDisplay}
          </a>
        </motion.div>

        <motion.ul {...rise(0.64)} className="mt-12 flex flex-wrap gap-2.5" aria-label="Our four departments">
          {DEPARTMENTS_CHIPS.map((chip) => (
            <li key={chip} className="glass-dark rounded-full px-4.5 py-2 font-cinzel text-[11px] font-semibold tracking-[0.22em] text-ivory/90 uppercase">
              {chip}
            </li>
          ))}
        </motion.ul>
      </div>

      <motion.a
        href="#what-we-do"
        {...rise(0.85)}
        className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 font-cinzel text-[9px] tracking-[0.3em] text-ivory/55 uppercase transition-colors hover:text-gold-pale"
        aria-label="Scroll to discover what we do"
      >
        Discover
        <ChevronDown className="animate-float h-4.5 w-4.5" aria-hidden />
      </motion.a>
    </section>
  );
}
