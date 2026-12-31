import { getSettingsRowAdmin } from "@/lib/admin/queries";
import { DEFAULT_SETTINGS } from "@/config/site";
import { SettingsForm, type SettingsFormValues } from "@/components/admin/settings-form";
import { PageTitle } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

function str(v: unknown, fallback: string) {
  return typeof v === "string" && v.length > 0 ? v : fallback;
}

export default async function AdminSettingsPage() {
  const row = await getSettingsRowAdmin().catch(() => null);
  const url = (k: string) => (typeof row?.[k] === "string" ? (row[k] as string) : "");

  const initial: SettingsFormValues = {
    phoneDisplay: str(row?.phone_display, DEFAULT_SETTINGS.phoneDisplay),
    phoneTel: str(row?.phone_tel, DEFAULT_SETTINGS.phoneTel),
    whatsapp: str(row?.whatsapp, DEFAULT_SETTINGS.whatsapp),
    email: str(row?.email, DEFAULT_SETTINGS.email),
    description: str(row?.description, DEFAULT_SETTINGS.description),
    footerNote: str(row?.footer_note, DEFAULT_SETTINGS.footerNote),
    instagram: url("instagram"),
    facebook: url("facebook"),
    linkedin: url("linkedin"),
    x: url("x"),
    youtube: url("youtube"),
  };

  return (
    <div>
      <PageTitle
        eyebrow="Configuration"
        title="Site Settings"
        detail="Single source of truth for contact details and social links. Blank socials stay hidden everywhere — including Instagram, until its official URL is added."
      />
      <div className="mt-8">
        <SettingsForm initial={initial} />
      </div>
    </div>
  );
}
