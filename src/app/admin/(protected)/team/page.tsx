import { listMediaAdmin, listTeamAdmin } from "@/lib/admin/queries";
import { TeamManager } from "@/components/admin/team-manager";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminTeamPage() {
  const [members, media] = await Promise.all([
    listTeamAdmin().catch(() => []),
    listMediaAdmin().catch(() => []),
  ]);
  return (
    <div>
      <PageTitle
        eyebrow="The Studio"
        title="Team"
        detail="Names, roles, bios and focus areas shown on the homepage and About page. Edit wording here — no code changes required."
      />
      <div className="mt-8">
        <TeamManager members={members} media={media} />
      </div>
    </div>
  );
}
