import { forwardRef, type ButtonHTMLAttributes } from "react";
import Link from "next/link";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * shadcn/ui-style Button (CVA variants) — the site's single button system.
 * Phase 2 admin UI will reuse this same primitive family.
 */
const buttonVariants = cva(
  "group/btn liquid-sheen relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-mono font-medium tracking-[0.12em] uppercase transition-all duration-500 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-60 active:scale-[0.98]",
  {
    variants: {
      variant: {
        gold: "bg-gradient-to-r from-[#8a5f14] via-[#d4af37] to-[#8a5f14] text-[#241a05] shadow-[0_16px_40px_-14px_rgba(184,134,43,0.65),inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-2px_6px_rgba(90,60,5,0.35)] hover:shadow-[0_20px_48px_-12px_rgba(184,134,43,0.8),inset_0_1px_0_rgba(255,255,255,0.55)] hover:-translate-y-0.5",
        abyss: "bg-abyss text-ivory shadow-[0_16px_40px_-16px_rgba(3,2,6,0.7)] hover:-translate-y-0.5 hover:bg-abyss-2",
        outline: "border border-ink/25 bg-transparent text-ink hover:border-gold hover:text-ink hover:-translate-y-0.5",
        outlineLight: "border border-ivory/35 bg-white/5 text-ivory backdrop-blur-md hover:border-gold-pale hover:text-white hover:-translate-y-0.5",
        ghostLight: "text-ivory hover:text-gold-pale",
        ghostDark: "text-ink hover:text-crimson",
      },
      size: {
        sm: "h-10 px-5 text-[11px]",
        md: "h-12 px-7 text-xs",
        lg: "h-14 px-9 text-[13px]",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: { variant: "gold", size: "md" },
  },
);

export interface ButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "color">,
    VariantProps<typeof buttonVariants> {
  href?: string;
  external?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, href, external, children, ...props }, ref) => {
    const classes = cn(buttonVariants({ variant, size }), className);
    if (href) {
      if (external || href.startsWith("http") || href.startsWith("tel:") || href.startsWith("mailto:")) {
        return (
          <a href={href} className={classes} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined}>
            {children}
          </a>
        );
      }
      return (
        <Link href={href} className={classes}>
          {children}
        </Link>
      );
    }
    return (
      <button ref={ref} className={classes} {...props}>
        {children}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
