import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Lunar phase system (Lunar Experience, brief Part 5) — server-safe parts.
 *
 * Phases are rendered eclipse-style: a pale disc with a shadow disc
 * sliding across it — new (covered) → crescent → quarter → gibbous →
 * full → waning. Stylised but faithful to the light/shadow boundary
 * that defines real lunar phases. The interactive scroll indicator
 * lives in moon-phase-indicator.tsx ("use client").
 */

export type MoonPhase =
  | "new"
  | "waxing-crescent"
  | "first-quarter"
  | "waxing-gibbous"
  | "full"
  | "waning-gibbous"
  | "last-quarter"
  | "waning-crescent";

/** Shadow-disc centre offset in disc radii (negative = shadow exits left). */
export const PHASE_OFFSET: Record<MoonPhase, number> = {
  new: 0,
  "waxing-crescent": -0.55,
  "first-quarter": -1.0,
  "waxing-gibbous": -1.55,
  full: -2.05,
  "waning-gibbous": 1.55,
  "last-quarter": 1.0,
  "waning-crescent": 0.55,
};

export const PHASE_LABEL: Record<MoonPhase, string> = {
  new: "New Moon",
  "waxing-crescent": "Waxing Crescent",
  "first-quarter": "First Quarter",
  "waxing-gibbous": "Waxing Gibbous",
  full: "Full Moon",
  "waning-gibbous": "Waning Gibbous",
  "last-quarter": "Last Quarter",
  "waning-crescent": "Waning Crescent",
};

/** Scroll progress (0..1) → shadow offset. Waxing to full at mid-page, then waning. */
export function shadowOffsetForProgress(p: number): number {
  const clamped = Math.min(1, Math.max(0, p));
  if (clamped <= 0.5) return -2.05 * (clamped * 2);
  const t = (clamped - 0.5) * 2;
  return 2.05 * (1 - t);
}

export function phaseForProgress(p: number): MoonPhase {
  const clamped = Math.min(1, Math.max(0, p));
  const order: MoonPhase[] =
    clamped <= 0.5
      ? ["new", "waxing-crescent", "first-quarter", "waxing-gibbous", "full"]
      : ["full", "waning-gibbous", "last-quarter", "waning-crescent", "new"];
  const t = clamped <= 0.5 ? clamped * 2 : (clamped - 0.5) * 2;
  const idx = Math.min(order.length - 1, Math.round(t * (order.length - 1)));
  return order[idx];
}

interface PhaseDiscProps {
  /** Shadow offset in disc radii. */
  offset: number;
  size: number;
  className?: string;
}

/** Eclipse-style phase disc (SVG mask: lit disc minus shadow disc). */
export function PhaseDisc({ offset, size, className }: PhaseDiscProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const r = 50;
  const gradId = `lg-${uid}`;
  const maskId = `lm-${uid}`;
  const shadowCx = offset * r;
  return (
    <svg
      width={size}
      height={size}
      viewBox="-52 -52 104 104"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id={gradId} cx="38%" cy="34%" r="80%">
          <stop offset="0%" stopColor="#F4F1E9" />
          <stop offset="55%" stopColor="#D5D8DF" />
          <stop offset="100%" stopColor="#879BB9" />
        </radialGradient>
        <mask id={maskId}>
          <circle r={r} fill="#fff" />
          <circle cx={shadowCx} r={r} fill="#000" />
        </mask>
      </defs>
      <circle r={r} fill={`url(#${gradId})`} mask={`url(#${maskId})`} />
      <circle r={r} fill="none" stroke="rgba(213,216,223,0.55)" strokeWidth="1.5" />
    </svg>
  );
}

interface MoonPhaseMarkProps {
  phase: MoonPhase;
  /** Show the phase name beside the disc (section storytelling). */
  withLabel?: boolean;
  size?: number;
  className?: string;
  /** Label tone: light = for dark sections, dark = for light sections. */
  tone?: "light" | "dark";
}

/** Small phase marker used as a section eyebrow (Part 5 storytelling). */
export function MoonPhaseMark({
  phase,
  withLabel = true,
  size = 26,
  className,
  tone = "dark",
}: MoonPhaseMarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <PhaseDisc offset={PHASE_OFFSET[phase]} size={size} />
      {withLabel && (
        <span
          className={cn(
            "font-mono text-[10px] font-medium tracking-[0.32em] uppercase",
            tone === "light" ? "text-lunar-blue" : "text-eclipse",
          )}
        >
          {PHASE_LABEL[phase]}
        </span>
      )}
    </span>
  );
}
