"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateSettings } from "@/lib/admin/actions";
import { AdminButton, AdminField, adminInputClass, adminTextareaClass } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";

export interface SettingsFormValues {
  phoneDisplay: string; phoneTel: string; whatsapp: string; email: string;
  description: string; footerNote: string;
  instagram: string; facebook: string; linkedin: string; x: string; youtube: string;
}

export function SettingsForm({ initial }: { initial: SettingsFormValues }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [form, setForm] = useState(initial);
  const set = <K extends keyof SettingsFormValues>(k: K, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const dirty = JSON.stringify(form) !== JSON.stringify(initial);

  const save = () =>
    start(async () => {
      const res = await updateSettings(form);
      if (!res.ok) return toast(res.error ?? "Could not save settings.", "error");
      toast("Site settings saved — public pages updated.");
      router.refresh();
    });

  return (
    <div className="space-y-6">
      <section className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-8" aria-label="Contact settings">
        <h2 className="font-display text-xl font-bold text-ink">Verified public contact information</h2>
        <p className="mt-1.5 text-sm text-ink-soft">These values drive the header, footer, floating actions and structured data across the whole site.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <AdminField label="Phone (display)">
            <input value={form.phoneDisplay} onChange={(e) => set("phoneDisplay", e.target.value)} className={adminInputClass} />
          </AdminField>
          <AdminField label="Phone (tel: link)" hint="International format, e.g. +919311857277">
            <input value={form.phoneTel} onChange={(e) => set("phoneTel", e.target.value)} className={adminInputClass} />
          </AdminField>
          <AdminField label="WhatsApp link" hint="Full https://wa.me/… URL">
            <input value={form.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} className={adminInputClass} inputMode="url" />
          </AdminField>
          <AdminField label="Email">
            <input type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={adminInputClass} />
          </AdminField>
          <div className="md:col-span-2">
            <AdminField label="Business description (SEO)">
              <textarea rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} className={adminTextareaClass} />
            </AdminField>
          </div>
          <div className="md:col-span-2">
            <AdminField label="Footer note">
              <input value={form.footerNote} onChange={(e) => set("footerNote", e.target.value)} className={adminInputClass} />
            </AdminField>
          </div>
        </div>
      </section>

      <section className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-8" aria-label="Social links">
        <h2 className="font-display text-xl font-bold text-ink">Official social URLs</h2>
        <p className="mt-1.5 text-sm text-ink-soft">
          Leave a profile blank and it stays hidden everywhere. Instagram appears only once its official URL is added here.
        </p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <AdminField label="Instagram URL">
            <input value={form.instagram} onChange={(e) => set("instagram", e.target.value)} className={adminInputClass} placeholder="https://www.instagram.com/…" inputMode="url" />
          </AdminField>
          <AdminField label="Facebook URL">
            <input value={form.facebook} onChange={(e) => set("facebook", e.target.value)} className={adminInputClass} placeholder="https://www.facebook.com/…" inputMode="url" />
          </AdminField>
          <AdminField label="LinkedIn URL">
            <input value={form.linkedin} onChange={(e) => set("linkedin", e.target.value)} className={adminInputClass} placeholder="https://www.linkedin.com/…" inputMode="url" />
          </AdminField>
          <AdminField label="YouTube URL">
            <input value={form.youtube} onChange={(e) => set("youtube", e.target.value)} className={adminInputClass} placeholder="https://www.youtube.com/…" inputMode="url" />
          </AdminField>
          <AdminField label="X (Twitter) URL">
            <input value={form.x} onChange={(e) => set("x", e.target.value)} className={adminInputClass} placeholder="https://x.com/…" inputMode="url" />
          </AdminField>
        </div>
      </section>

      <div className="flex items-center gap-3">
        <AdminButton loading={pending} disabled={!dirty} onClick={save}>Save Settings</AdminButton>
        {dirty && <span className="text-sm text-ink-faint" role="status">Unsaved changes</span>}
      </div>
    </div>
  );
}
