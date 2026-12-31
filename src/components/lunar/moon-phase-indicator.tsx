"use client";

import { useEffect, useRef, useState } from "react";
import {
  PHASE_LABEL,
  phaseForProgress,
  shadowOffsetForProgress,
  type MoonPhase,
} from "@/components/lunar/moon-phase";

/**
 * Scroll-linked moon-phase indicator (desktop, decorative).
 * The moon waxes to full by mid-page, then wanes — mirroring the site's
 * phase storytelling arc. Hidden on smaller screens and when the user
 * prefers reduced motion; never interactive, never blocks navigation.
 */
export function MoonPhaseIndicator() {
  const discRef = useRef<SVGCircleElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    setEnabled(true);

    let raf = 0;
    let current = 0;
    let target = 0;
    let lastPhase: MoonPhase | "" = "";

    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      target = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const tick = () => {
      current += (target - current) * 0.12;
      if (Math.abs(target - current) < 0.0004) current = target;
      const disc = discRef.current;
      if (disc) {
        disc.setAttribute("cx", String(shadowOffsetForProgress(current) * 50));
      }
      const phase = phaseForProgress(current);
      if (labelRef.current && phase !== lastPhase) {
        lastPhase = phase;
        labelRef.current.textContent = PHASE_LABEL[phase];
      }
      raf = window.requestAnimationFrame(tick);
    };

    measure();
    raf = window.requestAnimationFrame(tick);
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  if (!enabled) return null;

  const uid = "scroll-indicator";
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 right-5 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 xl:flex"
    >
      <span className="h-16 w-px bg-gradient-to-b from-transparent to-moonstone/40" />
      <svg width="34" height="34" viewBox="-52 -52 104 104" focusable="false">
        <defs>
          <radialGradient id={`${uid}-lg`} cx="38%" cy="34%" r="80%">
            <stop offset="0%" stopColor="#F4F1E9" />
            <stop offset="55%" stopColor="#D5D8DF" />
            <stop offset="100%" stopColor="#879BB9" />
          </radialGradient>
          <mask id={`${uid}-lm`}>
            <circle r="50" fill="#fff" />
            <circle ref={discRef} cx="0" r="50" fill="#000" />
          </mask>
        </defs>
        <circle r="50" fill={`url(#${uid}-lg)`} mask={`url(#${uid}-lm)`} />
        <circle r="50" fill="none" stroke="rgba(213,216,223,0.5)" strokeWidth="1.5" />
      </svg>
      <span
        ref={labelRef}
        className="font-mono text-[8px] font-medium tracking-[0.28em] text-lunar-blue uppercase [writing-mode:vertical-rl]"
      >
        New Moon
      </span>
      <span className="h-16 w-px bg-gradient-to-t from-transparent to-moonstone/40" />
    </div>
  );
}
