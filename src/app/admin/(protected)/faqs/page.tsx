import { listFaqsAdmin } from "@/lib/admin/queries";
import { FaqManager } from "@/components/admin/faq-manager";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminFaqsPage() {
  const faqs = await listFaqsAdmin().catch(() => []);
  return (
    <div>
      <PageTitle
        eyebrow="Homepage"
        title="FAQs"
        detail="Active questions feed the homepage accordion (and its FAQ structured data). Reorder with the arrows; hide without deleting via the visibility toggle."
      />
      <div className="mt-8">
        <FaqManager initial={faqs} />
      </div>
    </div>
  );
}
