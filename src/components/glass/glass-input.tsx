import { forwardRef, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * Translucent input surface that matches the liquid-glass system.
 * Used for search/filters on public pages and light-touch in admin forms.
 */
export const GlassInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-12 w-full rounded-full border border-white/60 bg-white/55 px-5 text-sm text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.85),0_10px_30px_-18px_rgba(28,22,38,0.4)] backdrop-blur-md transition-all duration-300 placeholder:text-ink-faint hover:border-gold/50 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none",
        className,
      )}
      {...props}
    />
  ),
);
GlassInput.displayName = "GlassInput";
