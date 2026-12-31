"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cn, EASE_LUNA } from "@/lib/utils";

interface GlassModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
  /** Panel anchored bottom-right (floating assistant pattern). */
  anchored?: boolean;
}

/**
 * Glass dialog shell: dimmed backdrop blur, crystal panel, spring-like
 * entrance/exit (self-contained AnimatePresence). The caller owns
 * Escape handling where needed.
 */
export function GlassModal({ open, onClose, title, children, className, anchored = false }: GlassModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="glass-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={cn("fixed inset-0 z-[90]", anchored ? "pointer-events-none" : "flex items-center justify-center p-4")}
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className={cn(
              "pointer-events-auto absolute inset-0 h-full w-full cursor-default",
              anchored ? "bg-transparent" : "bg-abyss/60 backdrop-blur-sm",
            )}
          />
          <motion.div
            initial={{ opacity: 0, y: anchored ? 16 : 24, scale: anchored ? 0.98 : 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE_LUNA }}
            className={cn(
              "glass-crystal relative overflow-hidden text-ivory shadow-glass-dark",
              anchored
                ? "pointer-events-auto absolute right-3 bottom-24 max-h-[calc(100svh-8rem)] w-[min(23rem,calc(100vw-1.5rem))] overflow-y-auto rounded-[1.75rem] sm:right-6 sm:bottom-28"
                : "w-full max-w-lg rounded-[1.75rem]",
              className,
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label={`Close ${title}`}
              className="glass-dark absolute top-3.5 right-3.5 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full text-ivory/80 transition-colors hover:border-gold-pale/60 hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
