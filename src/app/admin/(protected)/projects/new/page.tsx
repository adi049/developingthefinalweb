import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { listMediaAdmin, listPortfolioCategoriesAdmin } from "@/lib/admin/queries";
import { ProjectForm } from "@/components/admin/project-form";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function NewProjectPage() {
  const [categories, media] = await Promise.all([
    listPortfolioCategoriesAdmin().catch(() => []),
    listMediaAdmin().catch(() => []),
  ]);
  return (
    <div>
      <Link href="/admin/projects" className="mb-5 inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.18em] text-ink-soft uppercase transition-colors hover:text-gold-dark">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All projects
      </Link>
      <PageTitle eyebrow="Portfolio" title="New project" detail="Create the case study, choose its cover, then attach media from the Media Library after saving." />
      <div className="mt-8">
        <ProjectForm project={null} categories={categories} media={media} attached={[]} />
      </div>
    </div>
  );
}
