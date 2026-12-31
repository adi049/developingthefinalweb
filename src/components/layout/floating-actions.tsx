"use client";

import { useEffect, useState } from "react";
import { Mail, Phone, Send, Sparkles, X } from "lucide-react";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";
import { GlassTooltip } from "@/components/glass/glass-tooltip";
import { GlassModal } from "@/components/glass/glass-modal";
import { siteConfig } from "@/config/site";
import { DEFAULT_SETTINGS } from "@/config/site";
import type { SiteSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Floating contact actions (brief §14) + Luna AI visual preparation.
 * WhatsApp + Call use VERIFIED numbers from central config.
 * The assistant panel is a Phase-3-ready design: chat-style glass window
 * (GlassModal) with an honest "arriving soon" message and real human
 * channels — the input is disabled until the AI backend exists; no fake
 * chat is simulated.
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
      <GlassModal
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        title={`${siteConfig.aiAssistant.label} — coming soon`}
        anchored
        className="mesh-dark"
      >
        <div aria-hidden className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-royal/35 blur-3xl" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/60 to-transparent" />

        <div className="relative flex items-center gap-3 border-b border-line-light px-5 py-4 pr-14">
          <span className="glass-iridescent flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gold-pale shadow-glass-dark" aria-hidden>
            <Sparkles className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-display text-[15px] font-extrabold tracking-[-0.01em]">{siteConfig.aiAssistant.label}</p>
            <p className="flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] text-ivory/60 uppercase" aria-live="polite">
              Preparing
              <span className="inline-flex gap-1" aria-hidden>
                <span className="typing-dot h-1 w-1 rounded-full bg-gold-pale" />
                <span className="typing-dot h-1 w-1 rounded-full bg-gold-pale [animation-delay:0.2s]" />
                <span className="typing-dot h-1 w-1 rounded-full bg-gold-pale [animation-delay:0.4s]" />
              </span>
            </p>
          </div>
        </div>

        <div className="relative space-y-3 px-5 py-5">
          <div className="glass-liquid max-w-[92%] rounded-2xl rounded-bl-md p-4">
            <p className="font-serif text-[17px] leading-snug text-ivory/95 italic">{siteConfig.aiAssistant.note}</p>
            <p className="mt-2 text-[13px] leading-relaxed text-ivory/70">
              Our AI assistant arrives in a later phase. Until then, a human is one tap away:
            </p>
          </div>

          <div className="flex flex-wrap gap-2 pt-1" aria-label="Contact a human now">
            <a
              href={settings.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-liquid inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.12em] text-ivory uppercase transition-all duration-300 hover:border-[#25d366]/60"
            >
              <WhatsAppIcon className="h-4 w-4 text-[#4ce080]" aria-hidden /> WhatsApp
            </a>
            <a
              href={`tel:${settings.phoneTel}`}
              className="glass-liquid inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.12em] text-ivory uppercase transition-all duration-300 hover:border-gold-pale/60"
            >
              <Phone className="h-4 w-4 text-gold-pale" aria-hidden /> Call
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="glass-liquid inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.12em] text-ivory uppercase transition-all duration-300 hover:border-electric-bright/60"
            >
              <Mail className="h-4 w-4 text-gold-pale" aria-hidden /> Email
            </a>
          </div>
        </div>

        <div className="relative border-t border-line-light px-4 py-4">
          <div className="glass-dark flex items-center gap-2 rounded-full p-1.5 pl-5 opacity-70">
            <label htmlFor="luna-ai-input" className="sr-only">
              Ask Luna (coming soon)
            </label>
            <input
              id="luna-ai-input"
              type="text"
              disabled
              placeholder="Ask Luna — coming soon"
              className="w-full bg-transparent text-sm text-ivory placeholder:text-ivory/45 focus:outline-none disabled:cursor-not-allowed"
            />
            <button
              type="button"
              disabled
              aria-label="Send (available when Luna AI launches)"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold-bright to-[#8a5f14] text-[#241a05] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <p className="mt-3 text-center font-mono text-[9px] tracking-[0.22em] text-ivory/40 uppercase">
            Luna AI · Phase 3
          </p>
        </div>
      </GlassModal>

      {actions.map((action) => (
        <GlassTooltip key={action.id} label={action.label} side="left">
          <a
            href={action.href}
            {...(action.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            aria-label={action.label}
            className={cn(
              "glass-liquid group relative flex h-12 w-12 items-center justify-center rounded-full text-ivory shadow-glass-dark transition-all duration-300 hover:-translate-y-0.5 sm:h-13 sm:w-13",
              action.hover,
            )}
          >
            {action.icon}
          </a>
        </GlassTooltip>
      ))}

      <GlassTooltip label="Luna Assistant — Soon" side="left">
        <button
          type="button"
          onClick={() => setAiOpen((v) => !v)}
          aria-expanded={aiOpen}
          aria-label={aiOpen ? "Close Luna Assistant" : "Open Luna Assistant (coming soon)"}
          className={cn(
            "group relative flex h-13 w-13 items-center justify-center rounded-full shadow-glass-dark transition-all duration-300 hover:-translate-y-0.5 sm:h-14 sm:w-14",
            aiOpen
              ? "bg-gradient-to-br from-gold-bright to-[#8a5f14] text-[#241a05]"
              : "glass-iridescent text-gold-pale hover:border-gold-pale/60",
          )}
        >
          <span aria-hidden className="absolute inset-0 overflow-hidden rounded-full">
            <span className="animate-spin-slow absolute -inset-[40%] bg-[conic-gradient(from_0deg,transparent_0deg,rgba(255,255,255,0.35)_60deg,transparent_130deg,rgba(212,175,55,0.3)_220deg,transparent_300deg)]" />
          </span>
          {aiOpen ? <X className="relative h-5.5 w-5.5" aria-hidden /> : <Sparkles className="relative h-5.5 w-5.5" aria-hidden />}
          {!aiOpen && (
            <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold-bright opacity-70" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-gold-bright" />
            </span>
          )}
        </button>
      </GlassTooltip>
    </div>
  );
}
