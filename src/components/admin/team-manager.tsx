"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { AdminMediaRow } from "@/lib/admin/queries";
import type { TeamMember } from "@/lib/types";
import { updateTeamMember } from "@/lib/admin/actions";
import { MediaPicker } from "@/components/admin/media-picker";
import { AdminButton, AdminField, adminInputClass, adminTextareaClass } from "@/components/admin/ui";
import { useToast } from "@/components/admin/toast";
import { cn } from "@/lib/utils";

const lines = (v: string[]) => v.join("\n");
const unlines = (v: string) => v.split("\n").map((s) => s.trim()).filter(Boolean);

export function TeamManager({ members, media }: { members: TeamMember[]; media: AdminMediaRow[] }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [drafts, setDrafts] = useState<Record<string, Record<string, string>>>({});
  const [photoChoice, setPhotoChoice] = useState<Record<string, string | null>>({});

  const get = (m: TeamMember) => ({
    name: m.name,
    displayName: m.displayName,
    epithet: m.epithet,
    credentialLine: m.credentialLine,
    bio: m.bio,
    rolesText: lines(m.roles),
    focusText: lines(m.focus),
    stackText: lines(m.stack ?? []),
    objectPosition: m.objectPosition,
    ...(drafts[m.id!] ?? {}),
  });
  const set = (id: string, patch: Record<string, string>) =>
    setDrafts((s) => ({ ...s, [id]: { ...(s[id] ?? {}), ...patch } }));

  const save = (m: TeamMember) => {
    const d = get(m);
    start(async () => {
      const res = await updateTeamMember(m.id!, {
        name: d.name, displayName: d.displayName, epithet: d.epithet, credentialLine: d.credentialLine,
        bio: d.bio, roles: unlines(d.rolesText), focus: unlines(d.focusText), stack: unlines(d.stackText),
        objectPosition: d.objectPosition, photoMediaId: photoChoice[m.id!] ?? m.photoMediaId ?? null,
      });
      if (!res.ok) return toast(res.error ?? "Could not save.", "error");
      toast(`${m.displayName} updated — live on About & home.`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {members.map((member) => {
        const d = get(member);
        return (
          <section key={member.id} className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-8" aria-label={`Edit ${member.name}`}>
            <div className="flex items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- local portrait preview */}
              <img src={member.photo.src} alt="" className="h-14 w-14 rounded-full border border-line object-cover" style={{ objectPosition: member.objectPosition }} />
              <div>
                <h2 className="font-display text-xl font-bold text-ink">{member.displayName}</h2>
                <p className="text-sm text-ink-faint">{member.roles.join(" · ")} · slug <code className="font-mono">{member.slug}</code></p>
              </div>
            </div>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              <AdminField label="Full name">
                <input value={d.name} onChange={(e) => set(member.id!, { name: e.target.value })} className={adminInputClass} />
              </AdminField>
              <AdminField label="Display name (heading)">
                <input value={d.displayName} onChange={(e) => set(member.id!, { displayName: e.target.value })} className={adminInputClass} />
              </AdminField>
              <AdminField label="Roles (one per line)">
                <textarea rows={2} value={d.rolesText} onChange={(e) => set(member.id!, { rolesText: e.target.value })} className={adminTextareaClass} />
              </AdminField>
              <AdminField label="Epithet">
                <input value={d.epithet} onChange={(e) => set(member.id!, { epithet: e.target.value })} className={adminInputClass} placeholder="The Developer" />
              </AdminField>
              <AdminField label="Credential line">
                <input value={d.credentialLine} onChange={(e) => set(member.id!, { credentialLine: e.target.value })} className={adminInputClass} />
              </AdminField>
              <AdminField label="Photo focal point (object-position)" hint="e.g. 50% 35% — used to crop portrait images.">
                <input value={d.objectPosition} onChange={(e) => set(member.id!, { objectPosition: e.target.value })} className={cn(adminInputClass, "font-mono")} />
              </AdminField>
              <div className="md:col-span-2">
                <AdminField label="Bio">
                  <textarea rows={4} value={d.bio} onChange={(e) => set(member.id!, { bio: e.target.value })} className={adminTextareaClass} />
                </AdminField>
              </div>
              <AdminField label="Focus areas (one per line)">
                <textarea rows={4} value={d.focusText} onChange={(e) => set(member.id!, { focusText: e.target.value })} className={adminTextareaClass} />
              </AdminField>
              <AdminField label="Stack / tools (one per line, optional)">
                <textarea rows={4} value={d.stackText} onChange={(e) => set(member.id!, { stackText: e.target.value })} className={adminTextareaClass} />
              </AdminField>
            </div>
            <div className="mt-6">
              <p className="mb-2 font-cinzel text-[11px] font-bold tracking-[0.18em] text-ink uppercase">Profile image (published media)</p>
              <p className="text-sm text-ink-soft">
                Leave unselected to keep the current studio portrait. After publishing a replacement in the Media
                Library, assign it here — the team photo then updates across the site.
              </p>
              <div className="mt-4">
                <MediaPicker
                  media={media}
                  value={photoChoice[member.id!] ?? member.photoMediaId ?? null}
                  onChange={(id) => setPhotoChoice((c) => ({ ...c, [member.id!]: id }))}
                  kindFilter="image"
                />
              </div>
            </div>
            <div className="mt-6 border-t border-line pt-5">
              <AdminButton loading={pending} onClick={() => save(member)}>Save {member.displayName}</AdminButton>
            </div>
          </section>
        );
      })}
    </div>
  );
}
