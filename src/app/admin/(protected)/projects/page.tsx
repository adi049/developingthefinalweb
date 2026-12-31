import { listProjectsAdmin } from "@/lib/admin/queries";
import { ProjectsManager } from "@/components/admin/projects-manager";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const projects = await listProjectsAdmin().catch(() => []);
  return (
    <div>
      <PageTitle
        eyebrow="Portfolio"
        title="Projects"
        detail="Case studies with dynamic categories, cover media, attached screenshots/photos/videos and SEO. Publish to push a project live on /work instantly."
      />
      <div className="mt-8">
        <ProjectsManager projects={projects} />
      </div>
    </div>
  );
}
