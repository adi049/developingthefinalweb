import Link from "next/link";
import { ArrowUpRight, Mail, Phone } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { WhatsAppIcon } from "@/components/layout/whatsapp-icon";
import { siteConfig } from "@/config/site";
import { DEFAULT_SETTINGS } from "@/config/site";
import type { Department, SiteSettings } from "@/lib/types";

const EXPLORE = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Our Work", href: "/work" },
  { label: "Gallery", href: "/gallery" },
  { label: "Industries", href: "/industries" },
  { label: "Our Process", href: "/process" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
];

export function Footer({
  departmentList = [],
  settings = DEFAULT_SETTINGS,
}: {
  /** Departments from the repository layer (Supabase when configured). */
  departmentList?: Department[];
  /** Merged site settings (DB overrides verified defaults). */
  settings?: SiteSettings;
}) {
  const year = new Date().getFullYear();
  const socials = {
    instagram: settings.instagram,
    facebook: settings.facebook,
    linkedin: settings.linkedin,
    x: settings.x,
    youtube: settings.youtube,
  };

  return (
    <footer className="mesh-dark noise-overlay relative overflow-hidden text-ivory">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold-bright/70 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[42rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -right-32 -bottom-40 h-96 w-96 rounded-full bg-royal/20 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-crimson/15 blur-3xl" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 pt-16 pb-8 sm:px-6 md:px-10 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo variant="footer" />
            <p className="mt-5 font-cinzel text-[10px] font-medium tracking-[0.38em] text-gold-pale/80 uppercase">
              {siteConfig.tagline.split(" • ").map((w, i) => (
                <span key={w}>
                  {i > 0 && <span className="mx-1.5 text-gold-bright/60">•</span>}
                  {w}
                </span>
              ))}
            </p>
            <p className="mt-4 max-w-sm font-serif text-lg leading-relaxed text-ivory/70 italic">
              {siteConfig.positioning} Websites, automation, creative and growth — one studio, one identity.
            </p>
            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href={settings.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-dark inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors hover:border-[#25d366]/50"
              >
                <WhatsAppIcon className="h-4 w-4 text-[#4ce080]" /> WhatsApp
              </a>
              <a
                href={`tel:${settings.phoneTel}`}
                className="glass-dark inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-cinzel text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors hover:border-gold-pale/50"
              >
                <Phone className="h-4 w-4 text-gold-pale" aria-hidden /> {settings.phoneDisplay}
              </a>
            </div>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="font-cinzel text-[11px] font-bold tracking-[0.3em] text-ivory/50 uppercase">Explore</h3>
              <ul className="mt-5 space-y-2.5">
                {EXPLORE.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="link-sweep font-cinzel text-[13px] tracking-[0.12em] text-ivory/75 uppercase transition-colors hover:text-gold-pale">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-cinzel text-[11px] font-bold tracking-[0.3em] text-ivory/50 uppercase">Services</h3>
              <ul className="mt-5 space-y-2.5">
                {departmentList.map((dept) => (
                  <li key={dept.slug}>
                    <Link href={`/services/${dept.slug}`} className="link-sweep font-cinzel text-[13px] tracking-[0.12em] text-ivory/75 uppercase transition-colors hover:text-gold-pale">
                      {dept.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/services" className="group inline-flex items-center gap-1 font-cinzel text-[13px] tracking-[0.12em] text-gold-pale/90 uppercase hover:text-gold-pale">
                    All Services <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-cinzel text-[11px] font-bold tracking-[0.3em] text-ivory/50 uppercase">Contact</h3>
              <ul className="mt-5 space-y-3 text-sm text-ivory/75">
                <li>
                  <a href={`tel:${settings.phoneTel}`} className="inline-flex items-center gap-2 transition-colors hover:text-gold-pale">
                    <Phone className="h-4 w-4 text-gold-bright/80" aria-hidden /> {settings.phoneDisplay}
                  </a>
                </li>
                <li>
                  <a href={`mailto:${settings.email}`} className="inline-flex items-center gap-2 break-all transition-colors hover:text-gold-pale">
                    <Mail className="h-4 w-4 shrink-0 text-gold-bright/80" aria-hidden /> {settings.email}
                  </a>
                </li>
                <li>
                  <a href={settings.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition-colors hover:text-gold-pale">
                    <WhatsAppIcon className="h-4 w-4 shrink-0 text-[#4ce080]" /> Chat on WhatsApp
                  </a>
                </li>
                {/* Social links render only when verified URLs are configured (site.ts). */}
                {Object.entries({ Instagram: socials.instagram, Facebook: socials.facebook, LinkedIn: socials.linkedin, X: socials.x, YouTube: socials.youtube })
                  .filter(([, url]) => Boolean(url))
                  .map(([label, url]) => (
                    <li key={label}>
                      <a href={url as string} target="_blank" rel="noopener noreferrer" className="link-sweep font-cinzel text-[13px] tracking-[0.12em] uppercase transition-colors hover:text-gold-pale">
                        {label}
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line-light pt-6 sm:flex-row">
          <p className="font-cinzel text-[11px] tracking-[0.24em] text-ivory/50 uppercase">
            © {year} {siteConfig.name}. All rights reserved.
          </p>
          <p className="font-serif text-base text-ivory/45 italic">{settings.footerNote}</p>
          <nav aria-label="Legal" className="flex gap-6">
            <Link href="/privacy" className="link-sweep font-cinzel text-[11px] tracking-[0.2em] text-ivory/60 uppercase transition-colors hover:text-gold-pale">
              Privacy Policy
            </Link>
            <Link href="/terms" className="link-sweep font-cinzel text-[11px] tracking-[0.2em] text-ivory/60 uppercase transition-colors hover:text-gold-pale">
              Terms &amp; Conditions
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
