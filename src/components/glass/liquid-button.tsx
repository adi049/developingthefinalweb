"use client";

import { useRef, type ReactNode } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { Magnetic } from "./magnetic";

type LiquidButtonVariant = "gold" | "crystal" | "frosted";

const VARIANT_CLASS: Record<LiquidButtonVariant, string> = {
  gold:
    "bg-gradient-to-r from-[#8a5f14] via-gold-bright to-[#8a5f14] text-[#241a05] shadow-[0_18px_45px_-14px_rgba(184,134,43,0.65),inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-2px_6px_rgba(90,60,5,0.35)]",
  crystal: "glass-crystal text-ivory",
  frosted: "glass-frosted text-ink",
};

interface LiquidButtonProps {
  children: ReactNode;
  href?: string;
  external?: boolean;
  variant?: LiquidButtonVariant;
  size?: "md" | "lg";
  magnetic?: boolean;
  className?: string;
  ariaLabel?: string;
}

/**
 * Premium CTA with a liquid ripple originating at the press point.
 * Ripple is suppressed under prefers-reduced-motion. Space Grotesk
 * label per the Liquid Experience type system.
 */
export function LiquidButton({
  children,
  href,
  external = false,
  variant = "gold",
  size = "lg",
  magnetic = false,
  className,
  ariaLabel,
}: LiquidButtonProps) {
  const reduce = useReducedMotion();
  const hostRef = useRef<HTMLElement | null>(null);

  const spawnRipple = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce) return;
    const host = hostRef.current;
    if (!host) return;
    const rect = host.getBoundingClientRect();
    const span = document.createElement("span");
    const d = Math.max(rect.width, rect.height) * 2.2;
    span.className = "luna-ripple";
    span.style.width = span.style.height = `${d}px`;
    span.style.left = `${e.clientX - rect.left}px`;
    span.style.top = `${e.clientY - rect.top}px`;
    host.appendChild(span);
    window.setTimeout(() => span.remove(), 750);
  };

  const classes = cn(
    "luna-ripple-host group/lbtn inline-flex items-center justify-center gap-2.5 rounded-full font-mono font-medium tracking-[0.14em] uppercase transition-all duration-500 ease-out hover:-translate-y-0.5 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
    size === "lg" ? "h-14 px-9 text-[13px]" : "h-12 px-7 text-xs",
    VARIANT_CLASS[variant],
    className,
  );

  const inner = (
    <>
      <span className="pointer-events-none absolute inset-0 rounded-full" aria-hidden />
      <span className="relative z-[1] inline-flex items-center gap-2.5">{children}</span>
    </>
  );

  let node: ReactNode;
  if (href) {
    if (external || href.startsWith("http")) {
      node = (
        <a
          ref={(el) => { hostRef.current = el; }}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          className={classes}
          onPointerDown={spawnRipple}
        >
          {inner}
        </a>
      );
    } else {
      node = (
        <Link
          ref={(el) => { hostRef.current = el; }}
          href={href}
          aria-label={ariaLabel}
          className={classes}
          onPointerDown={spawnRipple}
        >
          {inner}
        </Link>
      );
    }
  } else {
    node = (
      <button
        ref={(el) => { hostRef.current = el; }}
        type="button"
        aria-label={ariaLabel}
        className={classes}
        onPointerDown={spawnRipple}
      >
        {inner}
      </button>
    );
  }

  return magnetic ? <Magnetic>{node}</Magnetic> : node;
}
