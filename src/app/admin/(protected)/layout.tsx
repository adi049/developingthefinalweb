import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/admin/auth";
import { AdminShell } from "@/components/admin/shell";
import { ToastProvider } from "@/components/admin/toast";

export const metadata: Metadata = {
  title: "Admin — Managed By Luna",
  robots: { index: false, follow: false },
};

/** Every /admin route (except login, which lives outside this layout group via its own path segment) requires a verified DB admin role. */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const profile = await requireAdmin();
  return (
    <ToastProvider>
      <AdminShell adminName={profile.displayName} adminEmail={profile.email}>
        {children}
      </AdminShell>
    </ToastProvider>
  );
}
