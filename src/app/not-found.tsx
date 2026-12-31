import type { Metadata } from "next";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page Not Found",
  description: "The page you are looking for has moved or does not exist. Return to the Managed By Luna homepage.",
  robots: { index: false, follow: true },
};

export default function NotFoundPage() {
  return (
    <section className="mesh-dark noise-overlay relative flex min-h-[100svh] items-center overflow-hidden px-4 pt-28 pb-20 text-ivory sm:px-6 md:px-10" aria-label="Page not found">
      <div aria-hidden className="animate-drift pointer-events-none absolute -top-24 right-[-6%] h-96 w-96 rounded-full bg-royal/35 blur-3xl" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 left-[-6%] h-96 w-96 rounded-full bg-crimson/25 blur-3xl" />
      <div className="relative z-10 mx-auto w-full max-w-3xl text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-line-light bg-white/5 text-gold-pale">
          <Compass className="h-8 w-8" aria-hidden />
        </span>
        <p className="mt-8 font-display text-[clamp(4rem,14vw,8rem)] leading-none font-bold">
          <span className="text-silver-gradient">404</span>
        </p>
        <h1 className="mt-4 font-display text-3xl font-bold text-balance sm:text-4xl">
          This page drifted <span className="text-champagne-gradient">out of orbit.</span>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-ivory/70">
          The address you followed no longer exists here — but everything important is one tap away.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3.5">
          <Button href="/" size="lg">
            Return Home <ArrowRight className="h-4 w-4" aria-hidden />
          </Button>
          <Button href="/work" variant="outlineLight" size="lg">
            Explore Our Work
          </Button>
        </div>
      </div>
    </section>
  );
}
