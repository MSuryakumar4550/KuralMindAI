import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { DustParticles } from "@/components/DustParticles";
import { Reveal } from "@/components/Reveal";
import { SiteFooter } from "@/components/SiteFooter";

type LegalPageShellProps = {
  title: string;
  eyebrow?: string;
  intro: string;
  lastUpdated: string;
  children: ReactNode;
  activeNav?: "privacy" | "terms";
};

export function LegalPageShell({
  title,
  eyebrow = "Legal",
  intro,
  lastUpdated,
  children,
  activeNav,
}: LegalPageShellProps) {
  return (
    <main className="brass-frame relative min-h-screen overflow-hidden">
      <DustParticles />

      <div className="pointer-events-none absolute left-1/2 top-0 h-[380px] w-[640px] -translate-x-1/2 rounded-full bg-gold/7 blur-[110px]" />

      <header className="relative z-10 mx-auto mt-6 flex max-w-5xl items-center justify-between rounded-2xl border border-gold/15 bg-black/25 px-6 py-3.5 backdrop-blur-md sm:px-8">
        <Link to="/" className="transition hover:opacity-90">
          <BrandLogo size={40} showWordmark />
        </Link>
        <nav className="hidden gap-8 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground sm:flex">
          <Link to="/" className="transition-colors hover:text-gold">
            Home
          </Link>
          <Link to="/about" className="transition-colors hover:text-gold">
            About
          </Link>
          <Link
            to="/wisdom"
            search={{ q: "", lang: "English" }}
            className="transition-colors hover:text-gold"
          >
            Wisdom
          </Link>
        </nav>
      </header>

      <section className="relative z-10 mx-auto max-w-3xl px-6 pb-16 pt-14 sm:pt-20">
        <Reveal>
          <p className="font-display text-[11px] tracking-[0.28em] text-gold/85">{eyebrow}</p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">Last updated: {lastUpdated}</p>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">{intro}</p>
        </Reveal>

        <div className="mt-12 space-y-10">{children}</div>

        <Reveal className="mt-14">
          <aside className="rounded-xl border border-gold/25 bg-[#FAF7F2]/[0.06] px-6 py-6 sm:px-8 sm:py-7">
            <p className="font-display text-[11px] tracking-[0.22em] text-gold/85">Related</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {activeNav !== "privacy" && (
                <Link to="/privacy" className="text-muted-foreground transition hover:text-gold">
                  Privacy Policy
                </Link>
              )}
              {activeNav !== "terms" && (
                <Link to="/terms" className="text-muted-foreground transition hover:text-gold">
                  Terms of Service
                </Link>
              )}
              <Link to="/about" className="text-muted-foreground transition hover:text-gold">
                About KuralMind AI
              </Link>
            </div>
          </aside>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}

type LegalSectionProps = {
  title: string;
  children: ReactNode;
  delayMs?: number;
};

export function LegalSection({ title, children, delayMs = 0 }: LegalSectionProps) {
  return (
    <Reveal delayMs={delayMs}>
      <section>
        <h2 className="font-display text-[11px] tracking-[0.22em] text-gold/85">{title}</h2>
        <div className="mt-3 space-y-3 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
          {children}
        </div>
      </section>
    </Reveal>
  );
}
