import { listGalleryCategoriesAdmin, listGalleryItemsAdmin, listMediaAdmin } from "@/lib/admin/queries";
import { GalleryManager } from "@/components/admin/gallery-manager";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  const [items, categories, media] = await Promise.all([
    listGalleryItemsAdmin().catch(() => []),
    listGalleryCategoriesAdmin().catch(() => []),
    listMediaAdmin().catch(() => []),
  ]);
  return (
    <div>
      <PageTitle
        eyebrow="Public Gallery"
        title="Gallery Management"
        detail="Curate the public /gallery: published media from the library or external video URLs, with captions, alt text, ordering and featured flags. Only published items are ever public."
      />
      <div className="mt-8">
        <GalleryManager items={items} categories={categories} media={media} />
      </div>
    </div>
  );
}
