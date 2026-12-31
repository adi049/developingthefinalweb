"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, Loader2, LogIn } from "lucide-react";
import { loginAction } from "@/lib/admin/actions";
import { cn } from "@/lib/utils";

const ERRORS: Record<string, string> = {
  invalid: "Incorrect email or password. Please try again.",
  unauthorized: "This account is not an authorized administrator. If you believe this is a mistake, contact the studio owner.",
  generic: "Sign-in could not be completed. Please try again in a moment.",
};

export function LoginForm({ hasError }: { hasError?: boolean }) {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const urlError = params.get("error");
  const errorText = localError ?? (urlError || hasError ? ERRORS[urlError ?? "invalid"] ?? ERRORS.generic : null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    start(async () => {
      const fd = new FormData();
      fd.set("email", email.trim());
      fd.set("password", password);
      const res = await loginAction(fd);
      if (!res.ok) {
        setLocalError(res.error ?? ERRORS.invalid);
        setPassword("");
        return;
      }
      router.push("/admin");
      router.refresh();
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      {errorText && (
        <p role="alert" className="rounded-2xl border border-crimson/40 bg-crimson/25 px-4.5 py-3.5 text-sm text-rose-100">
          {errorText}
        </p>
      )}
      <div className="mt-2 space-y-5">
        <div>
          <label htmlFor="admin-email" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.2em] text-ivory/75 uppercase">
            Administrator email
          </label>
          <input
            id="admin-email"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@managedbyluna.com"
            className="h-12 w-full rounded-xl border border-white/20 bg-white/[0.07] px-4 text-[15px] text-ivory placeholder:text-ivory/35 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="admin-password" className="mb-2 block font-cinzel text-[11px] font-bold tracking-[0.2em] text-ivory/75 uppercase">
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type={show ? "text" : "password"}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-12 w-full rounded-xl border border-white/20 bg-white/[0.07] pr-12 pl-4 text-[15px] text-ivory placeholder:text-ivory/35 focus:border-gold focus:ring-2 focus:ring-gold/30 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-ivory/60 transition-colors hover:text-ivory"
            >
              {show ? <EyeOff className="h-4.5 w-4.5" aria-hidden /> : <Eye className="h-4.5 w-4.5" aria-hidden />}
            </button>
          </div>
        </div>
        <button
          type="submit"
          disabled={pending || !email.trim() || password.length < 6}
          className={cn(
            "flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-gold-dark via-gold to-gold-bright font-cinzel text-[12px] font-bold tracking-[0.22em] text-[#241a05] uppercase shadow-[0_14px_36px_-12px_rgba(212,175,55,0.55)] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60",
          )}
        >
          {pending ? <Loader2 className="h-4.5 w-4.5 animate-spin" aria-hidden /> : <LogIn className="h-4.5 w-4.5" aria-hidden />}
          {pending ? "Verifying…" : "Enter Control Centre"}
        </button>
        <p className="text-center text-xs leading-relaxed text-ivory/50">
          Authorized administrators only. Every sign-in is recorded in the activity log.
        </p>
      </div>
    </form>
  );
}
