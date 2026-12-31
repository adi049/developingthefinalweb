import type { Metadata } from "next";
import type { ReactNode } from "react";
// Self-hosted brand typography (Fontsource — no external font requests).
import "@fontsource/cinzel/400.css";
import "@fontsource/cinzel/500.css";
import "@fontsource/cinzel/600.css";
import "@fontsource/cinzel/700.css";
import "@fontsource/cinzel/800.css";
import "@fontsource/cormorant-garamond/400.css";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/400-italic.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/space-grotesk/300.css";
import "@fontsource/space-grotesk/400.css";
import "@fontsource/space-grotesk/500.css";
import "@fontsource-variable/montserrat";
import "./globals.css";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { FloatingActions } from "@/components/layout/floating-actions";
import { LiquidFilters } from "@/components/glass/liquid-filters";
import { defaultMetadata } from "@/lib/seo";
import { departments as departmentsRepo, getSiteSettings } from "@/lib/repositories";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = defaultMetadata;

// Fontsource CSS variables consumed by @theme tokens in globals.css.
const fontVars = {
  "--font-cinzel": "'Cinzel'",
  "--font-cormorant": "'Cormorant Garamond'",
  "--font-montserrat": "'Montserrat Variable'",
  "--font-grotesk": "'Space Grotesk'",
} as React.CSSProperties;

/** Verified structured data only — no invented ratings, addresses or stats. */
function buildJsonLd(email: string, telephone: string, description: string) {
  return {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      url: siteConfig.url,
      logo: `${siteConfig.url}${siteConfig.logo}`,
      email,
      telephone,
      description,
      slogan: siteConfig.tagline,
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      url: siteConfig.url,
      name: siteConfig.name,
      publisher: { "@id": `${siteConfig.url}/#organization` },
      description,
    },
  ],
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [settings, departmentList] = await Promise.all([getSiteSettings(), departmentsRepo.list()]);
  const jsonLd = buildJsonLd(settings.email, settings.phoneTel, settings.description);
  return (
    <html lang="en" style={fontVars} className="scroll-smooth">
      <head>
        <meta name="theme-color" content="#030206" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="mesh-light min-h-screen bg-ivory font-sans text-ink antialiased">
        <LiquidFilters />
        <a href="#main-content" className="skip-link font-cinzel text-[11px] font-bold tracking-[0.18em] uppercase">
          Skip to content
        </a>
        <Header settings={settings} />
        <main id="main-content">{children}</main>
        <Footer departmentList={departmentList} settings={settings} />
        <FloatingActions settings={settings} />
      </body>
    </html>
  );
}
