"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Menu, Phone, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";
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
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          scrolled || open
            ? "border-b border-line bg-ivory/85 shadow-[0_12px_40px_-20px_rgba(28,22,38,0.35)] backdrop-blur-xl"
            : "border-b border-transparent bg-gradient-to-b from-ivory/80 to-transparent",
        )}
      >
        <div className="mx-auto flex h-[4.5rem] max-w-7xl items-center justify-between px-4 sm:px-6 md:px-10">
          <Logo />

          <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex xl:gap-9">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "link-sweep font-cinzel text-[12px] font-semibold tracking-[0.18em] uppercase transition-colors",
                  isActive(item.href) ? "text-crimson" : "text-ink-soft hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <a
              href={`tel:${settings.phoneTel}`}
              className="hidden items-center gap-2 font-cinzel text-[12px] font-semibold tracking-[0.14em] text-ink-soft transition-colors hover:text-crimson md:inline-flex"
              aria-label={`Call Managed By Luna at ${settings.phoneDisplay}`}
            >
              <Phone className="h-4 w-4" aria-hidden />
              <span className="hidden xl:inline">{settings.phoneDisplay}</span>
            </a>
            <Link
              href="/contact"
              className="liquid-sheen hidden h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#8a5f14] via-gold-bright to-[#8a5f14] px-6 font-cinzel text-[11px] font-bold tracking-[0.16em] text-[#241a05] uppercase shadow-gold transition-transform duration-300 hover:-translate-y-0.5 sm:inline-flex"
            >
              Start a Project
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-surface/80 text-ink backdrop-blur transition-colors hover:border-gold lg:hidden"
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
            transition={{ duration: 0.35 }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="relative z-10 flex min-h-full flex-col px-6 pt-28 pb-10">
              <nav aria-label="Mobile">
                <ul className="space-y-1">
                  {NAV.map((item, i) => (
                    <motion.li
                      key={item.href}
                      initial={{ opacity: 0, x: -24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 * i, duration: 0.5, ease: EASE_LUNA }}
                    >
                      <Link
                        href={item.href}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className={cn(
                          "flex items-center justify-between border-b border-line-light py-4 font-display text-3xl font-bold tracking-[0.04em] uppercase",
                          isActive(item.href) ? "text-gold-pale" : "text-ivory",
                        )}
                      >
                        {item.label}
                        <ArrowRight className="h-6 w-6 text-gold-bright/70" aria-hidden />
                      </Link>
                    </motion.li>
                  ))}
                </ul>
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.42, duration: 0.5, ease: EASE_LUNA }}
                className="mt-10 grid gap-3"
              >
                <Link
                  href="/contact"
                  className="liquid-sheen inline-flex h-13 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8a5f14] via-gold-bright to-[#8a5f14] py-3.5 font-cinzel text-xs font-bold tracking-[0.18em] text-[#241a05] uppercase"
                >
                  Start a Project <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={settings.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-dark inline-flex items-center justify-center gap-2 rounded-full px-4 py-3.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] text-ivory uppercase"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#4ce080]" /> WhatsApp
                  </a>
                  <a
                    href={`tel:${settings.phoneTel}`}
                    className="glass-dark inline-flex items-center justify-center gap-2 rounded-full px-4 py-3.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] text-ivory uppercase"
                  >
                    <Phone className="h-4 w-4 text-gold-pale" aria-hidden /> Call Us
                  </a>
                </div>
                <p className="mt-4 text-center font-cinzel text-[10px] tracking-[0.34em] text-ivory/50 uppercase">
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
