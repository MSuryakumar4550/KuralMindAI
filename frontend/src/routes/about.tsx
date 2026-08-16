import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  Compass,
  Flame,
  HeartHandshake,
  Lightbulb,
  Scale,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { DustParticles } from "@/components/DustParticles";
import { OilLamp } from "@/components/OilLamp";
import { Reveal } from "@/components/Reveal";
import { SiteFooter } from "@/components/SiteFooter";
import tiruvalluvarImg from "@/assets/Tiruvalluvar.jpeg";
import olaichuvvadiImg from "@/assets/Olaichuvvadi.jpeg";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — KuralMind AI" },
      {
        name: "description",
        content:
          "Ancient wisdom meets modern intelligence. Learn how KuralMind AI connects the Thirukkural with thoughtful guidance for today’s questions.",
      },
      { property: "og:title", content: "About KuralMind AI" },
      {
        property: "og:description",
        content: "A meaningful bridge between classical Tamil wisdom and modern intelligence.",
      },
    ],
  }),
  component: AboutPage,
});

const WHY = [
  {
    icon: ScrollText,
    title: "Timeless Wisdom",
    body: "Access centuries of ethical knowledge distilled in the Thirukkural — still clear, still human.",
  },
  {
    icon: Sparkles,
    title: "AI-Assisted Understanding",
    body: "Understand classical teachings through natural conversation, in the language you already use.",
  },
  {
    icon: Compass,
    title: "Real-Life Relevance",
    body: "Discover guidance shaped around the situations you face today — friendship, work, anger, doubt.",
  },
  {
    icon: Lightbulb,
    title: "Learn Through Reflection",
    body: "Encourages thoughtful learning rather than quick answers — a lamp for the mind, not a megaphone.",
  },
] as const;

const STEPS = [
  { title: "Ask a Question", body: "Share what weighs on you in English, Tamil, Hindi, Tanglish, Hinglish, Kannada, Malayalam, Telugu, Marathi, Mandarin Chinese, Danish, Italian, French, German, Spanish, and more." },
  { title: "Understand Your Situation", body: "We listen for the feeling beneath the words, not just the keywords." },
  { title: "Discover Relevant Teachings", body: "A fitting Kural is brought forward from Valluvar’s vast treasury." },
  { title: "Thoughtful Explanation", body: "Receive a clear reflection and small steps you can live today." },
] as const;

const VALUES = [
  {
    icon: BookOpen,
    title: "Wisdom",
    body: "Honor the depth of classical thought and keep it living, not locked in libraries alone.",
  },
  {
    icon: Scale,
    title: "Ethics",
    body: "Guide toward discernment and responsibility — never toward haste or hollow advice.",
  },
  {
    icon: Flame,
    title: "Learning",
    body: "Invite curiosity and quiet study; every conversation is a chance to grow inward.",
  },
  {
    icon: HeartHandshake,
    title: "Accessibility",
    body: "Open the doors of Sangam literature to anyone seeking clarity, regardless of background.",
  },
] as const;

const STATS = [
  { value: "1330+", label: "Kurals" },
  { value: "133", label: "Chapters" },
  { value: "2000+", label: "Years of Wisdom" },
  { value: "AI", label: "Contextual Guidance" },
] as const;

function AboutPage() {
  return (
    <main className="brass-frame relative min-h-screen overflow-hidden">
      <DustParticles />

      <div className="pointer-events-none absolute left-1/2 top-0 h-[380px] w-[640px] -translate-x-1/2 rounded-full bg-gold/7 blur-[110px]" />

      {/* Header */}
      <header className="relative z-10 mx-auto mt-6 flex max-w-5xl items-center justify-between rounded-2xl border border-gold/15 bg-black/25 px-6 py-3.5 backdrop-blur-md sm:px-8">
        <Link to="/" className="transition hover:opacity-90">
          <BrandLogo size={40} showWordmark />
        </Link>
        <nav className="hidden gap-8 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground sm:flex">
          <Link to="/" className="transition-colors hover:text-gold">
            Home
          </Link>
          <Link to="/about" className="text-gold">
            About
          </Link>
        </nav>
      </header>

      {/* 1. Hero */}
      <section className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-6 pb-20 pt-14 lg:grid-cols-2 lg:gap-16 lg:pb-28 lg:pt-20">
        <Reveal>
          <p className="font-display text-[11px] tracking-[0.28em] text-gold/85">
            About KuralMind AI
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-foreground sm:text-5xl lg:text-6xl">
            Ancient Wisdom.
            <span className="block text-gold">Modern Intelligence.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            KuralMind AI connects timeless teachings from the Thirukkural with modern
            intelligence — so people can navigate life’s questions with clarity,
            dignity, and a verse that still speaks.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/"
              className="btn-gold inline-flex items-center gap-2 rounded-md px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.18em]"
            >
              Try KuralMind
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href="#heritage"
              className="inline-flex items-center gap-2 rounded-md border border-gold/25 bg-black/30 px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.18em] text-foreground transition hover:border-gold/50 hover:text-gold"
            >
              Explore Thirukkural
            </a>
          </div>
        </Reveal>

        <Reveal delayMs={120} className="flex justify-center lg:justify-end">
          <div className="relative w-full max-w-md">
            <div className="parchment-card relative overflow-hidden p-8 sm:p-10">
              <div
                className="pointer-events-none absolute inset-0 opacity-40"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, transparent, transparent 28px, oklch(0.45 0.05 55 / 0.08) 28px, oklch(0.45 0.05 55 / 0.08) 29px)",
                }}
                aria-hidden
              />
              <div className="relative flex flex-col items-center text-center">
                <OilLamp size={120} />
                <p
                  className="mt-6 font-tamil text-lg leading-relaxed text-ink sm:text-xl"
                  style={{ fontFamily: "var(--font-tamil)" }}
                >
                  அறம் · பொருள் · இன்பம்
                </p>
                <p className="mt-3 font-serif-alt text-sm italic text-ink/70">
                  Virtue · Wealth · Love — the three paths of the Kural
                </p>
                <div className="mt-6 h-px w-24 bg-ink/20" />
                <p className="mt-6 font-display text-[10px] tracking-[0.28em] text-ink/55">
                  Palm-leaf · Oil lamp · Living verse
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 2. Mission */}
      <section className="relative z-10 border-y border-border/40 bg-black/15">
        <div className="mx-auto max-w-3xl px-6 py-20 text-center sm:py-24">
          <Reveal>
            <p className="font-display text-[11px] tracking-[0.28em] text-gold/80">Our Mission</p>
            <h2 className="mt-4 font-display text-3xl font-medium text-foreground sm:text-4xl">
              Keep the lamp of wisdom lit
            </h2>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground sm:text-lg">
              We exist to preserve timeless wisdom, make classical literature accessible,
              encourage thoughtful decisions, and connect tradition with technology —
              without diluting either.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 3. Why */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 py-20 sm:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-[11px] tracking-[0.28em] text-gold/80">Why KuralMind AI</p>
          <h2 className="mt-4 font-display text-3xl font-medium text-foreground sm:text-4xl">
            Built for seekers, not shortcuts
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {WHY.map((item, i) => (
            <Reveal key={item.title} delayMs={i * 60}>
              <article className="h-full rounded-xl border border-gold/15 bg-black/25 p-7 transition hover:border-gold/30">
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-gold/25 bg-gold/10 text-gold">
                  <item.icon className="h-4 w-4" aria-hidden />
                </div>
                <h3 className="mt-5 font-display text-xl text-foreground">{item.title}</h3>
                <p className="mt-2 font-serif-alt text-base leading-relaxed text-muted-foreground">
                  {item.body}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 4. How it works */}
      <section id="how-it-works" className="relative z-10 scroll-mt-24 border-y border-border/40 bg-black/10">
        <div className="mx-auto max-w-3xl px-6 py-20 sm:py-24">
          <Reveal className="text-center">
            <p className="font-display text-[11px] tracking-[0.28em] text-gold/80">How It Works</p>
            <h2 className="mt-4 font-display text-3xl font-medium text-foreground sm:text-4xl">
              From your question to a living verse
            </h2>
          </Reveal>

          <ol className="mt-14 space-y-0">
            {STEPS.map((step, i) => (
              <Reveal key={step.title} delayMs={i * 50}>
                <li className="relative flex gap-5 pb-10 last:pb-0">
                  <div className="flex flex-col items-center">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-gold/30 bg-gold/10 font-display text-xs text-gold">
                      0{i + 1}
                    </span>
                    {i < STEPS.length - 1 && (
                      <span className="mt-2 flex flex-col items-center text-gold/40" aria-hidden>
                        <ArrowDown className="h-4 w-4" />
                        <span className="mt-1 h-8 w-px bg-gold/20" />
                      </span>
                    )}
                  </div>
                  <div className="pt-1">
                    <h3 className="font-display text-lg text-foreground">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {step.body}
                    </p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Values */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 py-20 sm:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-[11px] tracking-[0.28em] text-gold/80">Core Values</p>
          <h2 className="mt-4 font-display text-3xl font-medium text-foreground sm:text-4xl">
            What we hold steady
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((item, i) => (
            <Reveal key={item.title} delayMs={i * 50}>
              <article className="h-full border-t border-gold/25 pt-6">
                <item.icon className="h-5 w-5 text-gold/80" aria-hidden />
                <h3 className="mt-4 font-display text-lg text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 6. Vision + Heritage */}
      <section id="heritage" className="relative z-10 scroll-mt-24">
        <div className="relative overflow-hidden border-y border-gold/20">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
            }}
            aria-hidden
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-gold/5 via-transparent to-gold/5" />
          <div className="relative mx-auto max-w-3xl px-6 py-24 text-center sm:py-28">
            <Reveal>
              <p className="font-display text-[11px] tracking-[0.28em] text-gold/80">Vision</p>
              <blockquote className="mt-6 font-serif-alt text-2xl italic leading-relaxed text-foreground sm:text-3xl">
                “Our vision is to become the world’s most meaningful bridge between
                classical wisdom and modern artificial intelligence.”
              </blockquote>
              <p className="mt-8 text-sm leading-relaxed text-muted-foreground sm:text-base">
                The Thirukkural has guided ethical life for two millennia. KuralMind AI
                does not replace that tradition — it invites a new generation to sit with
                it, one honest question at a time.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6.5 Classical Heritage Visual Gallery */}
      <section className="relative z-10 mx-auto max-w-6xl px-6 py-16 sm:py-24">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-[11px] tracking-[0.28em] text-gold/80">Historical Treasures</p>
          <h2 className="mt-4 font-display text-3xl font-medium text-foreground sm:text-4xl">
            Rooted in Tamil Heritage
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">
            From hand-etched palm leaves to living digital reflection — honoring the legacy of Saint Thiruvalluvar and the ancient manuscripts.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {/* Card 1: Saint Thiruvalluvar */}
          <Reveal delayMs={60}>
            <div className="group relative overflow-hidden rounded-2xl border border-gold/25 bg-black/40 p-6 transition duration-300 hover:border-gold/60 hover:shadow-[0_0_25px_rgba(212,175,55,0.15)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-gold/15 bg-black/60">
                <img
                  src={tiruvalluvarImg}
                  alt="Saint Thiruvalluvar — Classical Tamil Sage and Author of Thirukkural"
                  className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                <span className="absolute bottom-3 left-3 rounded-md border border-gold/30 bg-black/60 px-3 py-1 text-[11px] font-medium tracking-wider text-gold backdrop-blur-md">
                  Saint Thiruvalluvar
                </span>
              </div>
              <div className="mt-5">
                <h3 className="font-display text-xl text-foreground">The Divine Poet & Sage</h3>
                <p className="mt-2 font-serif-alt text-base leading-relaxed text-muted-foreground">
                  Authored 1,330 couplets divided into Aram (Ethics), Porul (Wealth & Governance), and Inbam (Love). His universal moral compass transcends time, religion, and geography.
                </p>
              </div>
            </div>
          </Reveal>

          {/* Card 2: Olai Chuvadi */}
          <Reveal delayMs={120}>
            <div className="group relative overflow-hidden rounded-2xl border border-gold/25 bg-black/40 p-6 transition duration-300 hover:border-gold/60 hover:shadow-[0_0_25px_rgba(212,175,55,0.15)]">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-gold/15 bg-black/60">
                <img
                  src={olaichuvvadiImg}
                  alt="Olai Chuvadi — Ancient Tamil Palm Leaf Manuscript"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />
                <span className="absolute bottom-3 left-3 rounded-md border border-gold/30 bg-black/60 px-3 py-1 text-[11px] font-medium tracking-wider text-gold backdrop-blur-md">
                  Olai Chuvadi (Palm Leaves)
                </span>
              </div>
              <div className="mt-5">
                <h3 className="font-display text-xl text-foreground">Ancient Manuscripts Preserved</h3>
                <p className="mt-2 font-serif-alt text-base leading-relaxed text-muted-foreground">
                  Before paper and print, scholars painstakingly carved each Thirukkural couplet into cured palm leaves using iron styluses, preserving Tamil wisdom across two millennia.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 7. Statistics */}
      <section className="relative z-10 mx-auto max-w-5xl px-6 py-20 sm:py-24">
        <Reveal className="text-center">
          <p className="font-display text-[11px] tracking-[0.28em] text-gold/80">At a Glance</p>
          <h2 className="mt-4 font-display text-3xl font-medium text-foreground sm:text-4xl">
            A treasury still open
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {STATS.map((stat, i) => (
            <Reveal key={stat.label} delayMs={i * 40}>
              <div className="rounded-xl border border-gold/15 bg-black/25 px-4 py-8 text-center">
                <p className="font-display text-3xl text-gold sm:text-4xl">{stat.value}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 8. Disclaimer */}
      <section className="relative z-10 mx-auto max-w-3xl px-6 pb-16">
        <Reveal>
          <aside className="rounded-xl border border-gold/25 bg-[#FAF7F2]/[0.06] px-6 py-6 sm:px-8 sm:py-7">
            <p className="font-display text-[11px] tracking-[0.22em] text-gold/85">Disclaimer</p>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">
              KuralMind AI is intended for educational and reflective purposes. It does not
              replace professional legal, financial, medical, psychological, or emergency
              advice. If you are in crisis, please seek qualified help immediately.
            </p>
          </aside>
        </Reveal>
      </section>

      {/* 9. Closing quote + CTA */}
      <section className="relative z-10 mx-auto max-w-3xl px-6 pb-24 text-center">
        <Reveal>
          <div className="mx-auto mb-8 h-px w-16 bg-gold/40" />
          <p className="font-serif-alt text-2xl italic leading-relaxed text-foreground sm:text-3xl">
            “Two thousand years of wisdom. One meaningful conversation.”
          </p>
          <Link
            to="/"
            className="btn-gold mt-10 inline-flex items-center gap-2 rounded-md px-6 py-3 font-display text-xs font-semibold uppercase tracking-[0.18em]"
          >
            Begin your question
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Reveal>
      </section>

      <SiteFooter />
    </main>
  );
}
