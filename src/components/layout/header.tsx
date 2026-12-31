"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, Menu, Phone, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";
import { LiquidButton } from "@/components/glass/liquid-button";
import { siteConfig } from "@/config/site";
import { DEFAULT_SETTINGS } from "@/config/site";
import type { SiteSettings } from "@/lib/types";
import { cn, EASE_LUNA } from "@/lib/utils";

const NAV = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Our Work", href: "/work" },
  { label: "Gallery", href: "/gallery" },
  { label: "Industries", href: "/industries" },
  { label: "Process", href: "/process" },
  { label: "Insights", href: "/insights" },
] as const;

/**
 * Floating liquid-glass navigation. The pill bar rests high and airy at
 * the top of the page; on scroll it compacts, deepens its blur and lifts
 * a soft shadow. Mobile opens a full-screen cinematic menu.
 */
export function Header({ settings = DEFAULT_SETTINGS }: { settings?: SiteSettings }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 px-3 transition-all duration-500 sm:px-5",
          scrolled ? "pt-2.5" : "pt-4",
        )}
      >
        <div
          className={cn(
            "glass-frosted mx-auto flex max-w-7xl items-center justify-between gap-3 rounded-full pr-2.5 pl-4 transition-all duration-500 sm:pl-5",
            scrolled
              ? "h-13 shadow-[0_20px_50px_-20px_rgba(28,22,38,0.45)]"
              : "h-16 shadow-[0_14px_40px_-22px_rgba(28,22,38,0.3)]",
          )}
        >
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-3.5 py-2 font-mono text-[11px] font-medium tracking-[0.14em] uppercase transition-all duration-300 xl:px-4",
                  isActive(item.href)
                    ? "bg-gold/20 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]"
                    : "text-ink-soft hover:bg-ink/5 hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            <a
              href={`tel:${settings.phoneTel}`}
              className="hidden items-center gap-2 rounded-full px-3 py-2 font-mono text-[11px] tracking-[0.12em] text-ink-soft transition-colors hover:text-ink md:inline-flex"
              aria-label={`Call Managed By Luna at ${settings.phoneDisplay}`}
            >
              <Phone className="h-4 w-4" aria-hidden />
              <span className="hidden xl:inline">{settings.phoneDisplay}</span>
            </a>
            <LiquidButton href="/contact" variant="gold" size="md" className="hidden h-11 shrink-0 px-6 sm:inline-flex">
              Start a Project
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/lbtn:translate-x-0.5" aria-hidden />
            </LiquidButton>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="glass-frosted inline-flex h-11 w-11 items-center justify-center rounded-full text-ink transition-transform duration-300 hover:scale-105 lg:hidden"
            >
              {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="mesh-dark noise-overlay fixed inset-0 z-40 overflow-y-auto lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE_LUNA }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            {/* Crescent watermark + liquid atmosphere */}
            <div aria-hidden className="pointer-events-none absolute top-1/2 -right-32 h-[30rem] w-[24rem] -translate-y-1/2">
              <Image
                src={siteConfig.crescentArtwork}
                alt=""
                width={600}
                height={900}
                className="h-full w-full object-cover opacity-25 [mask-image:radial-gradient(closest-side,#000_55%,transparent)]"
              />
            </div>
            <div aria-hidden className="animate-drift pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-royal/35 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute right-[-15%] bottom-[-10%] h-80 w-80 rounded-full bg-crimson/20 blur-3xl" />

            <div className="relative z-10 flex min-h-full flex-col px-6 pt-32 pb-10 sm:px-8">
              <nav aria-label="Mobile">
                <ul className="space-y-1">
                  {NAV.map((item, i) => (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, x: -28 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.07 * i, duration: 0.55, ease: EASE_LUNA }}
                    >
                      <Link
                        href={item.href}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className={cn(
                          "group flex items-baseline gap-4 border-b border-line-light py-4 transition-colors",
                          isActive(item.href) ? "text-gold-pale" : "text-ivory hover:text-gold-pale",
                        )}
                      >
                        <span className="font-mono text-[11px] tracking-[0.2em] text-gold-bright/70">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="font-display text-[clamp(1.7rem,7vw,2.3rem)] leading-none font-bold tracking-[-0.01em]">
                          {item.label}
                        </span>
                        <ArrowUpRight className="ml-auto h-5 w-5 shrink-0 self-center text-gold-bright/60 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.55, ease: EASE_LUNA }}
                className="mt-10 grid gap-3"
              >
                <LiquidButton href="/contact" variant="gold" size="lg" className="w-full">
                  Start a Project <ArrowRight className="h-4 w-4" aria-hidden />
                </LiquidButton>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={settings.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-liquid inline-flex items-center justify-center gap-2 rounded-full px-4 py-3.5 font-mono text-[11px] font-medium tracking-[0.14em] text-ivory uppercase transition-colors hover:border-[#25d366]/50"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#4ce080]" /> WhatsApp
                  </a>
                  <a
                    href={`tel:${settings.phoneTel}`}
                    className="glass-liquid inline-flex items-center justify-center gap-2 rounded-full px-4 py-3.5 font-mono text-[11px] font-medium tracking-[0.14em] text-ivory uppercase transition-colors hover:border-gold-pale/50"
                  >
                    <Phone className="h-4 w-4 text-gold-pale" aria-hidden /> Call Us
                  </a>
                </div>
                <p className="mt-5 text-center font-mono text-[10px] tracking-[0.3em] text-ivory/50 uppercase">
                  {siteConfig.tagline}
                </p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
