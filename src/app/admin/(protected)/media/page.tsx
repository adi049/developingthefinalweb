import { listMediaAdmin } from "@/lib/admin/queries";
import { MediaManager } from "@/components/admin/media-manager";
import { UploadWidget } from "@/components/admin/upload-widget";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const media = await listMediaAdmin().catch(() => []);
  return (
    <div>
      <PageTitle
        eyebrow="Assets"
        title="Media Library"
        detail="Uploads land as private drafts. Publishing moves a file to public storage; unpublishing moves it back. Images up to 6 MB upload directly — larger videos use resumable TUS — and bigger files can be linked externally from gallery items."
      />
      <div className="mt-8">
        <UploadWidget />
      </div>
      <div className="mt-8">
        <MediaManager media={media} />
      </div>
    </div>
  );
}
