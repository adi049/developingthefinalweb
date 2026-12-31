import { listDepartmentsAdmin } from "@/lib/admin/queries";
import { ServicesManager } from "@/components/admin/services-manager";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const departments = await listDepartmentsAdmin().catch(() => []);
  return (
    <div>
      <PageTitle
        eyebrow="Four Departments"
        title="Services"
        detail="Edit department copy and every service summary from here — changes cascade to the homepage, services pages, footer and enquiry form without any code deployment."
      />
      <div className="mt-8">
        <ServicesManager departments={departments} />
      </div>
    </div>
  );
}
