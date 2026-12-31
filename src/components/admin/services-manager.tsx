"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { Department } from "@/lib/types";
import { updateDepartment, updateService } from "@/lib/admin/actions";
import { AdminButton, AdminField, adminInputClass, adminTextareaClass } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { cn } from "@/lib/utils";

/** Edit department copy and every service summary/deliverable — no code changes needed (§12 Services). */
export function ServicesManager({ departments }: { departments: Department[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [openDept, setOpenDept] = useState<string | null>(departments[0]?.id ?? null);
  const [deptDrafts, setDeptDrafts] = useState<Record<string, Partial<Department>>>({});
  const [svcDrafts, setSvcDrafts] = useState<Record<string, { title: string; summary: string; deliverablesText: string }>>({});

  const run = (fn: () => Promise<{ ok: boolean; error?: string }>, done: string) =>
    start(async () => {
      const res = await fn();
      if (!res.ok) return toast(res.error ?? "Something went wrong.", "error");
      toast(done);
      router.refresh();
    });

  const getDept = (d: Department): Department => ({ ...d, ...(deptDrafts[d.id!] ?? {}) });
  const getSvc = (id: string, title: string, summary: string, deliverables: string[]) =>
    svcDrafts[id] ?? { title, summary, deliverablesText: deliverables.join("\n") };

  return (
    <div className="space-y-5">
      {departments.map((dept) => {
        const open = openDept === dept.id;
        const d = getDept(dept);
        return (
          <section key={dept.id} className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-surface shadow-lift" aria-label={`${dept.name} editor`}>
            <button
              type="button"
              onClick={() => setOpenDept(open ? null : dept.id!)}
              aria-expanded={open}
              className="flex w-full items-center gap-4 px-6 py-5 text-left"
            >
              <span className="font-mono text-sm text-gold">{dept.index}</span>
              <span className="flex-1">
                <span className="block font-display text-xl font-bold text-ink">{dept.name.replace("LUNA ", "Luna ")}</span>
                <span className="block text-[13px] text-ink-soft">{dept.capabilities.length} services · {dept.title}</span>
              </span>
              <ChevronDown className={cn("h-5 w-5 text-ink-faint transition-transform duration-300", open && "rotate-180")} aria-hidden />
            </button>
            {open && (
              <div className="border-t border-line px-6 py-6">
                <h3 className="font-display text-lg font-bold text-ink">Department copy</h3>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <AdminField label="Name">
                    <input value={d.name} onChange={(e) => setDeptDrafts((s) => ({ ...s, [dept.id!]: { ...d, name: e.target.value } }))} className={adminInputClass} />
                  </AdminField>
                  <AdminField label="Short name">
                    <input value={d.shortName} onChange={(e) => setDeptDrafts((s) => ({ ...s, [dept.id!]: { ...d, shortName: e.target.value } }))} className={adminInputClass} />
                  </AdminField>
                  <AdminField label="Title">
                    <input value={d.title} onChange={(e) => setDeptDrafts((s) => ({ ...s, [dept.id!]: { ...d, title: e.target.value } }))} className={adminInputClass} />
                  </AdminField>
                  <AdminField label="Accent">
                    <select value={d.accent} onChange={(e) => setDeptDrafts((s) => ({ ...s, [dept.id!]: { ...d, accent: e.target.value as Department["accent"] } }))} className={cn(adminInputClass, "appearance-none")} aria-label="Department accent">
                      {(["gold", "crimson", "violet", "electric"] as const).map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </AdminField>
                  <div className="md:col-span-2">
                    <AdminField label="Strapline">
                      <input value={d.strapline} onChange={(e) => setDeptDrafts((s) => ({ ...s, [dept.id!]: { ...d, strapline: e.target.value } }))} className={adminInputClass} />
                    </AdminField>
                  </div>
                  <div className="md:col-span-2">
                    <AdminField label="Description">
                      <textarea rows={4} value={d.description} onChange={(e) => setDeptDrafts((s) => ({ ...s, [dept.id!]: { ...d, description: e.target.value } }))} className={adminTextareaClass} />
                    </AdminField>
                  </div>
                </div>
                <div className="mt-5">
                  <AdminButton variant="dark" loading={pending} onClick={() => void run(() => updateDepartment(dept.id!, {
                    name: d.name, shortName: d.shortName, title: d.title, strapline: d.strapline, description: d.description, accent: d.accent,
                  }), "Department saved — live across the site.")}>
                    Save Department
                  </AdminButton>
                </div>

                <h3 className="mt-9 font-display text-lg font-bold text-ink">Services ({dept.capabilities.length})</h3>
                <ul className="mt-4 space-y-4">
                  {dept.capabilities.map((svc) => {
                    const sd = getSvc(svc.id!, svc.title, svc.summary, svc.deliverables);
                    const dirty = sd.title !== svc.title || sd.summary !== svc.summary || sd.deliverablesText !== svc.deliverables.join("\n");
                    return (
                      <li key={svc.id} className="rounded-2xl border border-line bg-ivory p-5">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <code className="rounded-full bg-ink/5 px-2.5 py-1 font-mono text-[11px] text-ink-soft">{svc.slug}</code>
                          <span className="font-display text-[16px] font-bold text-ink">{svc.title}</span>
                        </div>
                        <div className="mt-3.5 grid gap-4 md:grid-cols-2">
                          <AdminField label="Title">
                            <input value={sd.title} onChange={(e) => setSvcDrafts((s) => ({ ...s, [svc.id!]: { ...sd, title: e.target.value } }))} className={adminInputClass} />
                          </AdminField>
                          <AdminField label="Deliverables (one per line)">
                            <textarea rows={3} value={sd.deliverablesText} onChange={(e) => setSvcDrafts((s) => ({ ...s, [svc.id!]: { ...sd, deliverablesText: e.target.value } }))} className={adminTextareaClass} />
                          </AdminField>
                          <div className="md:col-span-2">
                            <AdminField label="Summary">
                              <textarea rows={3} value={sd.summary} onChange={(e) => setSvcDrafts((s) => ({ ...s, [svc.id!]: { ...sd, summary: e.target.value } }))} className={adminTextareaClass} />
                            </AdminField>
                          </div>
                        </div>
                        <div className="mt-3.5 flex justify-end">
                          <AdminButton variant="outline" loading={pending} disabled={!dirty} onClick={() => void run(() => updateService(svc.id!, {
                            title: sd.title, summary: sd.summary,
                            deliverables: sd.deliverablesText.split("\n").map((x) => x.trim()).filter(Boolean),
                          }), "Service saved.")}>
                            Save Service
                          </AdminButton>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
