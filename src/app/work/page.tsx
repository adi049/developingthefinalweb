import type { Metadata } from "next";
import { PageHero } from "@/components/sections/page-hero";
import { ProjectGallery } from "@/components/work/project-gallery";
import { CtaBand } from "@/components/sections/cta-band";
import { buildMetadata } from "@/lib/seo";
import { portfolioCategories, projects } from "@/lib/repositories";

export const metadata: Metadata = buildMetadata({
  title: "Our Work — Portfolio & Case Studies",
  description:
    "Verified live projects by Managed By Luna: websites, apps & software, AI & automation, social media, video editing and branding. Every project links to its production site.",
  path: "/work",
});

export const revalidate = 60;

export default async function WorkPage() {
  const [PROJECTS, CATEGORIES] = await Promise.all([projects.list(), portfolioCategories.listActive()]);
  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Our Work" }]}
        title={
          <>
            Selected work, <span className="text-champagne-gradient">honestly presented.</span>
          </>
        }
        description="Real businesses, real production websites. We publish only verified work — no fabricated metrics, no borrowed screenshots. Open any case study to see the scope, then visit the live site yourself."
      />
      <section className="mesh-light px-4 py-16 sm:px-6 md:px-10 md:py-20" aria-label="Project gallery">
        <div className="mx-auto max-w-7xl">
          <ProjectGallery allProjects={PROJECTS} categories={CATEGORIES} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
