import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";

/** Final project enquiry CTA — dark cinematic band with crescent artwork. */
export function CtaBand() {
  return (
    <section className="mesh-light px-4 py-20 sm:px-6 md:px-10 md:py-28" aria-label="Start a project">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] shadow-glass-dark">
        <div className="mesh-dark noise-overlay relative px-6 py-16 text-center text-ivory sm:px-12 md:py-20">
          <Image
            src={siteConfig.crescentArtwork}
            alt=""
            width={900}
            height={1350}
            aria-hidden
            className="pointer-events-none absolute top-1/2 -right-24 h-[26rem] w-auto -translate-y-1/2 object-cover opacity-35 [mask-image:radial-gradient(closest-side,#000_55%,transparent)] sm:-right-10"
          />
          <div className="relative z-10 mx-auto max-w-2xl">
            <Reveal>
              <p className="font-cinzel text-[11px] font-semibold tracking-[0.4em] text-gold-pale uppercase">Begin with a conversation</p>
            </Reveal>
            <Reveal delay={90}>
              <h2 className="mt-5 font-display text-[clamp(1.9rem,4.5vw,3.1rem)] leading-[1.12] font-bold text-balance">
                Let’s build what <span className="text-champagne-gradient">comes next</span> for your business.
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
                <Button href={`tel:${siteConfig.contact.phoneTel}`} variant="ghostLight" size="lg" className="font-cinzel normal-case tracking-[0.08em]">
                  <Phone className="h-4 w-4 text-gold-pale" aria-hidden /> {siteConfig.contact.phoneDisplay}
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
