"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Mail, Phone, Sparkles, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";
import { siteConfig } from "@/config/site";
import { DEFAULT_SETTINGS } from "@/config/site";
import type { SiteSettings } from "@/lib/types";
import { cn, EASE_LUNA } from "@/lib/utils";

/**
 * Floating contact actions (brief §14).
 * WhatsApp + Call use VERIFIED numbers from central config.
 * The AI assistant is a visual placeholder for Phase 3 — it opens an honest
 * "coming soon" panel with direct human channels; no fake chat is simulated.
 */
export function FloatingActions({ settings = DEFAULT_SETTINGS }: { settings?: SiteSettings }) {
  const [aiOpen, setAiOpen] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAiOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const actions = [
    {
      id: "whatsapp",
      label: "Chat on WhatsApp",
      href: settings.whatsapp,
      external: true,
      icon: <WhatsAppIcon className="h-5 w-5 text-[#4ce080]" />,
      hover: "hover:border-[#25d366]/60",
    },
    {
      id: "call",
      label: `Call ${settings.phoneDisplay}`,
      href: `tel:${settings.phoneTel}`,
      external: false,
      icon: <Phone className="h-5 w-5 text-gold-pale" aria-hidden />,
      hover: "hover:border-gold-pale/60",
    },
  ] as const;

  return (
    <div
      className={cn(
        "fixed right-3 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex flex-col items-end gap-2.5 transition-all duration-700 sm:right-5 sm:bottom-6",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
      )}
    >
      <AnimatePresence>
        {aiOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE_LUNA }}
            role="dialog"
            aria-label={`${siteConfig.aiAssistant.label} — coming soon`}
            className="glass-dark mesh-dark relative mb-1 w-[min(20rem,calc(100vw-2rem))] overflow-hidden rounded-3xl p-5 text-ivory shadow-glass-dark"
          >
            <button
              type="button"
              onClick={() => setAiOpen(false)}
              aria-label="Close assistant panel"
              className="absolute top-3 right-3 inline-flex h-8 w-8 items-center justify-center rounded-full border border-line-light text-ivory/70 transition-colors hover:text-white"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
            <p className="flex items-center gap-2 font-cinzel text-[10px] font-bold tracking-[0.3em] text-gold-pale uppercase">
              <Sparkles className="h-4 w-4" aria-hidden /> {siteConfig.aiAssistant.label}
            </p>
            <p className="mt-3 font-serif text-lg leading-snug text-ivory/90 italic">{siteConfig.aiAssistant.note}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ivory/65">
              Our AI assistant arrives in a later phase. Until then, a human is one tap away:
            </p>
            <div className="mt-4 grid gap-2">
              <a
                href={settings.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8a5f14] via-gold-bright to-[#8a5f14] px-4 py-2.5 font-cinzel text-[11px] font-bold tracking-[0.16em] text-[#241a05] uppercase"
              >
                <WhatsAppIcon className="h-4 w-4" /> WhatsApp Us
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="glass-dark inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] text-ivory uppercase"
              >
                <Mail className="h-4 w-4 text-gold-pale" aria-hidden /> {settings.email}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {actions.map((action) => (
        <a
          key={action.id}
          href={action.href}
          {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          aria-label={action.label}
          className={cn(
            "glass-dark group relative flex h-12 w-12 items-center justify-center rounded-full text-ivory shadow-glass-dark transition-all duration-300 hover:-translate-y-0.5 sm:h-13 sm:w-13",
            action.hover,
          )}
        >
          {action.icon}
          <span className="pointer-events-none absolute right-full mr-3 hidden rounded-full bg-abyss px-3 py-1.5 font-cinzel text-[10px] tracking-[0.18em] whitespace-nowrap text-ivory uppercase opacity-0 shadow-lg transition-all duration-300 group-hover:opacity-100 sm:block">
            {action.label}
          </span>
        </a>
      ))}

      <button
        type="button"
        onClick={() => setAiOpen((v) => !v)}
        aria-expanded={aiOpen}
        aria-label={aiOpen ? "Close Luna Assistant" : "Open Luna Assistant (coming soon)"}
        className={cn(
          "group relative flex h-12 w-12 items-center justify-center rounded-full shadow-glass-dark transition-all duration-300 hover:-translate-y-0.5 sm:h-13 sm:w-13",
          aiOpen
            ? "bg-gradient-to-br from-gold-bright to-[#8a5f14] text-[#241a05]"
            : "glass-dark text-gold-pale hover:border-gold-pale/60",
        )}
      >
        {aiOpen ? <X className="h-5 w-5" aria-hidden /> : <Sparkles className="h-5 w-5" aria-hidden />}
        {!aiOpen && (
          <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-bright opacity-70" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-gold-bright" />
          </span>
        )}
        <span className="pointer-events-none absolute right-full mr-3 hidden rounded-full bg-abyss px-3 py-1.5 font-cinzel text-[10px] tracking-[0.18em] whitespace-nowrap text-ivory uppercase opacity-0 shadow-lg transition-all duration-300 group-hover:opacity-100 sm:block">
          Luna Assistant — Soon
        </span>
      </button>
    </div>
  );
}
