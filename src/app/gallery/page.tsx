import type { Metadata } from "next";
import { PageHero } from "@/components/sections/page-hero";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { gallery } from "@/lib/repositories";

export const metadata: Metadata = buildMetadata({
  title: "Gallery — Photography, Film & Creative Media",
  description:
    "A living media gallery from the Managed By Luna studio: published photography, short films and creative work, filterable by category.",
  path: "/gallery",
});

export const revalidate = 60;

export default async function GalleryPage() {
  const [categories, items] = await Promise.all([gallery.categories(), gallery.items()]);
  return (
    <>
      <PageHero
        eyebrow="Gallery"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
        title={
          <>
            Light, motion <span className="text-champagne-gradient">&amp; the moments between.</span>
          </>
        }
        description="Published photography and short films from the studio — tap any piece to view it properly. New work arrives here as it is published; nothing unpublished is ever public."
      />
      <section className="mesh-light px-4 py-16 sm:px-6 md:px-10 md:py-20" aria-label="Media gallery">
        <div className="mx-auto max-w-7xl">
          <GalleryGrid items={items} categories={categories} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
