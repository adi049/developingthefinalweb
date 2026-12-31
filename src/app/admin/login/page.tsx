import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { getAdminProfile } from "@/lib/admin/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/layout/logo";

export const metadata: Metadata = {
  title: "Administrator Login — Managed By Luna",
  description: "Private administrator sign-in for the Managed By Luna control centre.",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; setup?: string }>;
}) {
  const { error, setup } = await searchParams;

  // Already signed in as a database-verified administrator → dashboard.
  if (await getAdminProfile()) redirect("/admin");

  const configured = isSupabaseConfigured();

  return (
    <main className="relative flex min-h-svh items-center justify-center overflow-hidden bg-abyss px-4 py-14">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -top-40 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-gold/10 blur-[120px]" />
        <div className="absolute -bottom-48 -left-32 h-96 w-96 rounded-full bg-royal/25 blur-[110px]" />
        <div className="absolute -right-32 -bottom-32 h-80 w-80 rounded-full bg-crimson/15 blur-[100px]" />
      </div>

      <Link href="/" className="absolute top-6 left-6 z-10 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 font-cinzel text-[10px] font-bold tracking-[0.2em] text-ivory/85 uppercase transition-colors hover:border-gold hover:text-gold-pale">
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Public site
      </Link>

      <section className="relative z-10 w-full max-w-md rounded-[2rem] border border-white/12 bg-white/[0.06] p-8 shadow-2xl backdrop-blur-xl sm:p-10" aria-label="Administrator sign in">
        <div className="flex flex-col items-center text-center">
          <Logo variant="crest" className="h-14 w-14" />
          <p className="mt-5 font-cinzel text-[10px] font-bold tracking-[0.34em] text-gold-pale/80 uppercase">Restricted access</p>
          <h1 className="mt-2 font-display text-[28px] leading-tight font-bold text-ivory">Administrator Login</h1>
          <p className="mt-2.5 text-sm leading-relaxed text-ivory/65">
            Managed By Luna control centre. Sign-in is limited to database-verified administrators — there is no public registration.
          </p>
        </div>

        <div className="mt-8">
          {!configured ? (
            <div className="rounded-2xl border border-amber-300/30 bg-amber-300/10 p-5 text-sm leading-relaxed text-amber-100" role="alert">
              <p className="font-cinzel text-[11px] font-bold tracking-[0.18em] uppercase">Backend not configured yet</p>
              <p className="mt-2">
                Supabase environment variables are not set on this deployment. Follow{" "}
                <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[12px]">docs/SUPABASE_SETUP.md</code> to
                connect the project, apply migrations and create the first administrator.
              </p>
            </div>
          ) : (
            <Suspense fallback={null}>
              <LoginForm hasError={Boolean(error)} />
            </Suspense>
          )}
          {setup && configured && (
            <p className="mt-4 text-center text-xs text-ivory/55">Setup mode: authentication is ready — finish the database setup, then sign in.</p>
          )}
        </div>

        <p className="mt-7 flex items-center justify-center gap-2 text-center font-mono text-[11px] tracking-wide text-ivory/45">
          <Lock className="h-3.5 w-3.5" aria-hidden /> Sessions are verified against the administrator database on every request.
        </p>
      </section>
    </main>
  );
}
