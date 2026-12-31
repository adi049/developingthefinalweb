import Link from "next/link";
import { ArrowRight, Briefcase, FileText, Images, Inbox, Layers, PenLine } from "lucide-react";
import { getAdminProfile } from "@/lib/admin/auth";
import { getOverviewCountsAdmin, listActivityAdmin, listInquiriesAdmin } from "@/lib/admin/queries";
import { PageTitle, StatusBadge } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

function fmtDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

/** Overview — every number below is a live database count, never a placeholder. */
export default async function AdminOverviewPage() {
  const [admin, counts, activity, recentInquiries] = await Promise.all([
    getAdminProfile(),
    getOverviewCountsAdmin().catch(() => null),
    listActivityAdmin(8).catch(() => []),
    listInquiriesAdmin().then((rows) => rows.slice(0, 5)).catch(() => []),
  ]);

  const firstName = (admin?.displayName ?? "Administrator").split(" ")[0];
  const cards = [
    { label: "New inquiries", value: counts?.newInquiries ?? 0, href: "/admin/inquiries", icon: Inbox, accent: "text-crimson" },
    { label: "Total inquiries", value: counts?.totalInquiries ?? 0, href: "/admin/inquiries", icon: Briefcase, accent: "text-gold-dark" },
    { label: "Published projects", value: counts?.publishedProjects ?? 0, href: "/admin/projects", icon: Layers, accent: "text-violet-700" },
    { label: "Gallery items", value: counts?.galleryItems ?? 0, href: "/admin/gallery", icon: Images, accent: "text-electric" },
    { label: "Drafts waiting", value: counts?.draftContent ?? 0, href: "/admin/projects", icon: PenLine, accent: "text-ink-soft" },
  ];

  const quickLinks = [
    { href: "/admin/projects/new", label: "New project", note: "Case study with cover, media & SEO" },
    { href: "/admin/media", label: "Upload media", note: "Images & short video, TUS above 6 MB" },
    { href: "/admin/gallery", label: "New gallery item", note: "Publish to the public /gallery" },
    { href: "/admin/blog/new", label: "Write an article", note: "Insights, excerpts, SEO fields" },
    { href: "/admin/categories", label: "Manage categories", note: "Portfolio · gallery · blog filters" },
    { href: "/admin/settings", label: "Site settings", note: "Contact details & social links" },
  ];

  return (
    <div>
      <PageTitle eyebrow="Control Centre" title={`Welcome back, ${firstName}`} detail="Live numbers from the database — nothing here is decorative. Publishing anywhere in the CMS updates the public site automatically." />

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5" aria-label="Key counts">
        {cards.map((c) => (
          <Link key={c.label} href={c.href} className="group rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-lift transition-transform duration-300 hover:-translate-y-0.5">
            <c.icon className={`h-6 w-6 ${c.accent}`} aria-hidden />
            <p className="mt-3 font-display text-[34px] leading-none font-bold text-ink tabular-nums">{c.value}</p>
            <p className="mt-1.5 font-cinzel text-[10px] font-bold tracking-[0.2em] text-ink-faint uppercase">{c.label}</p>
          </Link>
        ))}
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <section className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-7" aria-label="Recent inquiries">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-ink">Latest inquiries</h2>
            <Link href="/admin/inquiries" className="inline-flex items-center gap-1.5 font-cinzel text-[10px] font-bold tracking-[0.18em] text-gold-dark uppercase hover:text-ink">
              Open inbox <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          {recentInquiries.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-ink/20 px-5 py-9 text-center text-sm text-ink-soft">
              No inquiries yet. New submissions from the contact form will appear here instantly.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-line">
              {recentInquiries.map((inq) => (
                <li key={inq.id} className="flex items-center gap-3 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-[16px] font-bold text-ink">{inq.fullName}</span>
                    <span className="block truncate text-[13px] text-ink-faint">{inq.service} · {fmtDate(inq.createdAt)}</span>
                  </span>
                  <StatusBadge status={inq.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-[var(--radius-card)] border border-line bg-surface p-6 shadow-lift sm:p-7" aria-label="Recent activity">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2.5 font-display text-xl font-bold text-ink"><FileText className="h-5 w-5 text-gold" aria-hidden /> Recent activity</h2>
            <Link href="/admin/activity" className="inline-flex items-center gap-1.5 font-cinzel text-[10px] font-bold tracking-[0.18em] text-gold-dark uppercase hover:text-ink">
              Full log <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
          {activity.length === 0 ? (
            <p className="mt-5 rounded-2xl border border-dashed border-ink/20 px-5 py-9 text-center text-sm text-ink-soft">
              Nothing logged yet. Logins, publishing and edits will be recorded here.
            </p>
          ) : (
            <ul className="mt-5 space-y-3.5">
              {activity.map((a) => (
                <li key={a.id} className="flex items-start gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden />
                  <span className="min-w-0">
                    <span className="block text-ink">
                      <strong className="font-semibold capitalize">{a.action.replaceAll("_", " ")}</strong>
                      {a.entityType ? <span className="text-ink-faint"> · {a.entityType}</span> : null}
                    </span>
                    <span className="block text-xs text-ink-faint">{a.email} · {fmtDate(a.createdAt)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-8" aria-label="Quick actions">
        <h2 className="font-display text-xl font-bold text-ink">Quick actions</h2>
        <div className="mt-4 grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {quickLinks.map((q) => (
            <Link key={q.href} href={q.href} className="group flex items-center justify-between gap-3 rounded-[var(--radius-card)] border border-line bg-surface p-5 shadow-lift transition-all hover:-translate-y-0.5 hover:border-gold/60">
              <span>
                <span className="block font-display text-[17px] font-bold text-ink">{q.label}</span>
                <span className="mt-0.5 block text-[13px] text-ink-faint">{q.note}</span>
              </span>
              <ArrowRight className="h-5 w-5 shrink-0 text-gold transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
