"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { EASE_LUNA } from "@/lib/utils";

/**
 * Page transition system (App Router `template`): a short, elegant fade-rise
 * on navigation. Never blocks content; disabled under reduced motion.
 */
export default function Template({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: EASE_LUNA }}
    >
      {children}
    </motion.div>
  );
}
