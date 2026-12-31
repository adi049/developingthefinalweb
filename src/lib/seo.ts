import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

interface BuildMetadataInput {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  publishedTime?: string;
  keywords?: string[];
  /** Per-route OG/Twitter image (falls back to the site OG image). */
  image?: string;
}

/** Per-route metadata with canonical URL, Open Graph and Twitter cards. */
export function buildMetadata({ title, description, path, type = "website", publishedTime, keywords, image }: BuildMetadataInput): Metadata {
  const url = `${siteConfig.url}${path === "/" ? "" : path}`;
  const ogImage = image?.trim() ? image : siteConfig.ogImage;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: siteConfig.name,
      type,
      locale: siteConfig.locale,
      images: [{ url: ogImage, width: 1200, height: 632, alt: `${siteConfig.name} — ${siteConfig.tagline}` }],
      ...(publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: { index: true, follow: true },
  };
}

export const defaultMetadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Premium Websites, AI Automation, Creative & Growth`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  keywords: [
    "Managed By Luna",
    "digital agency",
    "website development",
    "AI automation",
    "WhatsApp automation",
    "social media management",
    "video editing",
    "local SEO",
    "Meta Ads",
    "creative studio",
  ],
  alternates: { canonical: siteConfig.url },
  openGraph: {
    title: `${siteConfig.name} | Premium Websites, AI Automation, Creative & Growth`,
    description: siteConfig.description,
    url: siteConfig.url,
    siteName: siteConfig.name,
    type: "website",
    locale: siteConfig.locale,
    images: [{ url: siteConfig.ogImage, width: 1200, height: 632, alt: `${siteConfig.name} — ${siteConfig.tagline}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | ${siteConfig.tagline}`,
    description: siteConfig.description,
    images: [siteConfig.ogImage],
  },
  robots: { index: true, follow: true },
  icons: {
    icon: siteConfig.favicon,
    apple: siteConfig.logoSmall,
  },
};
