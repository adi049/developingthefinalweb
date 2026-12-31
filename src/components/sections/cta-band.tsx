
import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { FloatingGlassElement } from "@/components/glass/floating-glass";
import { siteConfig } from "@/config/site";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";

/**
 * Final project enquiry CTA — a closing liquid-glass composition:
 * iridescent depth, crescent artwork, floating glass orbs and a
 * water-distorted ambient blob, all behind one crystal panel.
 */
export function CtaBand() {
  return (
    <section className="mesh-light relative overflow-hidden px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-label="Start a project">
      <div aria-hidden className="animate-drift pointer-events-none absolute -top-24 left-[8%] h-80 w-80 rounded-full bg-royal/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-20 -bottom-24 h-80 w-80 rounded-full bg-crimson/10 blur-3xl" />

      <Reveal>
        <div className="glass-iridescent relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] shadow-glass-dark">
          <div className="mesh-dark noise-overlay relative overflow-hidden px-6 py-16 text-center text-ivory sm:px-12 md:py-24">
            {/* Crescent artwork */}
            <Image
              src={siteConfig.crescentArtwork}
              alt=""
              width={900}
              height={1350}
              aria-hidden
              className="pointer-events-none absolute top-1/2 -right-24 h-[27rem] w-auto -translate-y-1/2 object-cover opacity-35 [mask-image:radial-gradient(closest-side,#000_55%,transparent)] sm:-right-10"
            />
            {/* Liquid-distorted ambient blob (decorative only) */}
            <div aria-hidden className="pointer-events-none absolute top-[8%] left-[6%] hidden md:block">
              <div className="liquid-distort-soft animate-blob h-56 w-56 bg-gradient-to-br from-electric/25 via-royal/30 to-gold/20 blur-2xl" />
            </div>
            <FloatingGlassElement shape="orb" tint="gold" className="top-[18%] right-[30%] hidden h-12 w-12 opacity-70 lg:block" delay="0.6s" />
            <FloatingGlassElement shape="ring" className="bottom-[16%] left-[12%] hidden h-20 w-20 lg:block" delay="1.8s" />

            <div className="relative z-10 mx-auto max-w-2xl">
              <Reveal>
                <p className="font-mono text-[11px] font-medium tracking-[0.32em] text-gold-pale uppercase">Begin with a conversation</p>
              </Reveal>
              <Reveal delay={90}>
                <h2 className="mt-5 font-display text-[clamp(2rem,4.8vw,3.3rem)] leading-[1.08] font-extrabold tracking-[-0.02em] text-balance">
                  Let’s build what <span className="text-iridescent-gradient">comes next</span> for your business.
                </h2>
              </Reveal>
              <Reveal delay={180}>
                <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ivory/70">
                  Tell us where you are and where you want to be. We’ll bring the websites, automation, creative and growth thinking to get there.
                </p>
              </Reveal>
              <Reveal delay={260}>
                <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
                  <Button href="/contact" size="lg">
                    Start a Project <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" aria-hidden />
                  </Button>
                  <Button href={siteConfig.contact.whatsapp} external variant="outlineLight" size="lg">
                    <WhatsAppIcon className="h-4.5 w-4.5 text-[#4ce080]" /> WhatsApp Us
                  </Button>
                  <Button href={`tel:${siteConfig.contact.phoneTel}`} variant="ghostLight" size="lg" className="font-mono normal-case tracking-[0.08em]">
                    <Phone className="h-4 w-4 text-gold-pale" aria-hidden /> {siteConfig.contact.phoneDisplay}
                  </Button>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
