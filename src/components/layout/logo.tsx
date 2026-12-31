"use client";

import { useCallback, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface LogoProps {
  variant?: "header" | "footer" | "crest";
  className?: string;
}

/**
 * Official crest + typographic signature, preserving the source lockup.
 *
 * Hidden admin entry (brief §11): four quick clicks/taps on the logo within
 * ~2.5s navigate to /admin/login. This is ONLY a discovery mechanism — real
 * security is Supabase Auth + the admin_profiles role check (requireAdmin).
 */
export function Logo({ variant = "header", className }: LogoProps) {
  const router = useRouter();
  const clicks = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pulse, setPulse] = useState(0);

  const handleLogoClick = useCallback(() => {
    clicks.current += 1;
    setPulse((p) => p + 1);
    if (timer.current) clearTimeout(timer.current);
    if (clicks.current >= 4) {
      clicks.current = 0;
      router.push("/admin/login");
      return;
    }
    timer.current = setTimeout(() => {
      clicks.current = 0;
    }, 2500);
  }, [router]);

  if (variant === "crest") {
    return (
      <span className={cn("relative inline-block", className)}>
        <Image
          src={siteConfig.logo}
          alt={`${siteConfig.name} crest`}
          width={512}
          height={512}
          className="h-full w-full rounded-full object-cover"
          priority
        />
      </span>
    );
  }

  const dark = variant === "footer";
  return (
    <Link
      href="/"
      onClick={handleLogoClick}
      className={cn("group inline-flex items-center gap-3", className)}
      aria-label={`${siteConfig.name} — home`}
    >
      <motion.span
        key={pulse}
        initial={pulse ? { scale: 1.08 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
        className="relative h-11 w-11 shrink-0 rounded-full bg-gradient-to-tr from-gold/60 via-white/30 to-royal/40 p-[1.5px] shadow-[0_0_18px_rgba(212,175,55,0.35)] transition-shadow duration-500 group-hover:shadow-[0_0_26px_rgba(212,175,55,0.55)]"
      >
        <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-abyss">
          <Image src={siteConfig.logoSmall} alt="" width={256} height={256} className="h-full w-full scale-110 object-cover" />
        </span>
      </motion.span>
      <span className="flex flex-col text-left leading-none">
        <span className={cn("font-display text-[9px] font-medium tracking-[0.34em] uppercase", dark ? "text-ivory/60" : "text-ink-faint")}>
          Managed By
        </span>
        <span className={cn("mt-1 font-display text-lg font-bold tracking-[0.18em] uppercase", dark ? "text-silver-gradient" : "text-ink")}>
          Luna
        </span>
      </span>
    </Link>
  );
}
