import { listActivityAdmin } from "@/lib/admin/queries";
import { AdminEmpty, PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

function fmtDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default async function AdminActivityPage() {
  const logs = await listActivityAdmin(150).catch(() => []);
  return (
    <div>
      <PageTitle
        eyebrow="Audit Trail"
        title="Activity Logs"
        detail="Logins, creates, edits, publishing, deletions and settings changes — recorded without passwords, tokens or any secret material."
      />
      <div className="mt-8">
        {logs.length === 0 ? (
          <AdminEmpty title="No activity yet" detail="Administrator actions will be recorded here automatically." />
        ) : (
          <section className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-lift" aria-label="Activity log entries">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead>
                  <tr className="border-b border-line bg-ivory font-cinzel text-[10px] font-bold tracking-[0.18em] text-ink-faint uppercase">
                    <th scope="col" className="px-6 py-4">Action</th>
                    <th scope="col" className="px-6 py-4">Entity</th>
                    <th scope="col" className="px-6 py-4">Administrator</th>
                    <th scope="col" className="px-6 py-4">When</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-ivory/60">
                      <td className="px-6 py-3.5 font-semibold text-ink capitalize">{log.action.replaceAll("_", " ")}</td>
                      <td className="px-6 py-3.5 text-ink-soft">{log.entityType || "—"}</td>
                      <td className="px-6 py-3.5 text-ink-soft">{log.email || "—"}</td>
                      <td className="px-6 py-3.5 whitespace-nowrap text-ink-faint">{fmtDate(log.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
