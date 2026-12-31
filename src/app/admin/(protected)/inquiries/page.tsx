import { listInquiriesAdmin } from "@/lib/admin/queries";
import { InquiryManager } from "@/components/admin/inquiry-manager";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminInquiriesPage() {
  const inquiries = await listInquiriesAdmin().catch(() => []);
  return (
    <div>
      <PageTitle
        eyebrow="Studio Inbox"
        title="Inquiries"
        detail="Every enquiry-form submission lands here — private to administrators. Move items through New → Contacted → Qualified → Won / Lost, and keep notes only the studio can see."
      />
      <div className="mt-8">
        <InquiryManager initial={inquiries} />
      </div>
    </div>
  );
}
