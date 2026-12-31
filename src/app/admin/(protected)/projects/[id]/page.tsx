import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getProjectAdmin, listMediaAdmin, listPortfolioCategoriesAdmin, listProjectMediaAdmin } from "@/lib/admin/queries";
import { ProjectForm } from "@/components/admin/project-form";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, categories, media, attached] = await Promise.all([
    getProjectAdmin(id),
    listPortfolioCategoriesAdmin().catch(() => []),
    listMediaAdmin().catch(() => []),
    listProjectMediaAdmin(id).catch(() => []),
  ]);
  if (!project) notFound();

  return (
    <div>
      <Link href="/admin/projects" className="mb-5 inline-flex items-center gap-2 font-cinzel text-[11px] font-bold tracking-[0.18em] text-ink-soft uppercase transition-colors hover:text-gold-dark">
        <ArrowLeft className="h-4 w-4" aria-hidden /> All projects
      </Link>
      <PageTitle eyebrow={`/${project.slug}`} title={project.title} detail="Edit details, cover and attached media. Publishing revalidates /work and the sitemap immediately." />
      <div className="mt-8">
        <ProjectForm project={project} categories={categories} media={media} attached={attached} />
      </div>
    </div>
  );
}
