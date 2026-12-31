import type { ReactNode } from "react";

/** Root /admin layout: auth gating + shell live in the (protected) group so /admin/login stays reachable. */
export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
