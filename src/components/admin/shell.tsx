"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  FolderOpen,
  HelpCircle,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  Mail,
  Menu,
  Newspaper,
  Settings,
  Tags,
  Users,
  X,
  ScrollText,
  Images,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { logoutAction } from "@/lib/admin/actions";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Inquiries", href: "/admin/inquiries", icon: Mail },
  { label: "Projects", href: "/admin/projects", icon: FolderOpen },
  { label: "Portfolio Categories", href: "/admin/categories", icon: Tags },
  { label: "Media Library", href: "/admin/media", icon: ImageIcon },
  { label: "Gallery Management", href: "/admin/gallery", icon: Images },
  { label: "Services", href: "/admin/services", icon: Bot },
  { label: "Blog & Insights", href: "/admin/blog", icon: Newspaper },
  { label: "FAQs", href: "/admin/faqs", icon: HelpCircle },
  { label: "Team", href: "/admin/team", icon: Users },
  { label: "AI Manager", href: "/admin/ai", icon: Sparkles },
  { label: "Site Settings", href: "/admin/settings", icon: Settings },
  { label: "Activity Logs", href: "/admin/activity", icon: ScrollText },
] as const;

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
  return (
    <nav aria-label="Admin sections" className="space-y-1">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={onNavigate}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-all duration-200",
            isActive(item.href)
              ? "glass-frosted text-ink shadow-[inset_2px_0_0_#d4af37,0_10px_24px_-14px_rgba(28,22,38,0.35)]"
              : "text-ink-soft hover:bg-ink/5 hover:text-ink",
          )}
        >
          <item.icon className={cn("h-4.5 w-4.5 shrink-0", isActive(item.href) ? "text-[#8a5f14]" : "text-ink-faint")} aria-hidden />
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/** Premium admin chrome: desktop sidebar + mobile drawer. */
export function AdminShell({
  adminName,
  adminEmail,
  children,
}: {
  adminName: string;
  adminEmail: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const sidebarBody = (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-5 py-5">
        <Logo />
        <p className="mt-3 font-cinzel text-[10px] font-bold tracking-[0.3em] text-gold uppercase">Studio Control Center</p>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <NavLinks onNavigate={() => setOpen(false)} />
      </div>
      <div className="border-t border-line px-5 py-4">
        <p className="truncate text-sm font-semibold text-ink">{adminName}</p>
        <p className="truncate text-xs text-ink-faint">{adminEmail}</p>
        <div className="mt-3.5 flex gap-2">
          <Link
            href="/"
            className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-ink/15 text-[11px] font-bold tracking-[0.14em] text-ink uppercase transition-colors hover:border-gold"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Website
          </Link>
          <form action={async () => { await logoutAction(); }} className="flex-1">
            <button
              type="submit"
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-abyss text-[11px] font-bold tracking-[0.14em] text-ivory uppercase transition-colors hover:bg-crimson"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden /> Log out
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[17rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="glass-frosted sticky top-0 hidden h-screen border-r border-white/60 lg:block" aria-label="Admin sidebar">
        {sidebarBody}
      </aside>

      {/* Mobile top bar */}
      <div className="glass-frosted sticky top-0 z-40 flex items-center justify-between border-b border-white/60 px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-label="Open admin navigation"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 bg-surface text-ink"
        >
          <Menu className="h-5 w-5" aria-hidden />
        </button>
        <span className="font-mono text-[11px] font-medium tracking-[0.24em] text-ink uppercase">Luna Control Center</span>
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-abyss text-gold-pale">
          <Layers className="h-5 w-5" aria-hidden />
        </span>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Admin navigation">
          <button type="button" aria-label="Close navigation" onClick={() => setOpen(false)} className="absolute inset-0 bg-abyss/60 backdrop-blur-sm" />
          <aside className="glass-frosted absolute inset-y-0 left-0 w-[84vw] max-w-xs shadow-glass-dark">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close navigation"
              className="absolute top-4 right-4 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
            {sidebarBody}
          </aside>
        </div>
      )}

      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-10 lg:py-10" id="admin-content">
        <div className="mx-auto w-full max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
