import { createFileRoute } from "@tanstack/react-router";
import { useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, useCallback, useRef } from "react";
import { DustParticles } from "@/components/DustParticles";
import { BrandLogo } from "@/components/BrandLogo";
import { SiteFooter } from "@/components/SiteFooter";
import { ConnectivityBadge } from "@/components/ConnectivityBadge";
import { scrollToWithBounce } from "@/lib/utils";
import { ArrowRight, ChevronDown, Globe, Sparkles, Mic, AudioLines } from "lucide-react";
import { useSpeech } from "@/hooks/use-speech";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { SpeechTokens } from "@/components/SpeechTokens";
import { AuthMenu } from "@/components/AuthMenu";




const animatedTaglines = [
  "Every Question Has a Kural.",
  "Ancient Wisdom. Modern Life.",
  "Where Wisdom Meets You.",
  "Seek Wisdom. Find Clarity.",
  "Reflect. Discover. Grow.",
  "Wisdom Beyond Words.",
];

function AnimatedTagline() {
  const [currentIndex, setCurrentIndex] = useState(0);
  // Start with the first line already fully typed — no blank wait on load
  const [text, setText] = useState(animatedTaglines[0]);
  const [phase, setPhase] = useState<"typing" | "pause" | "deleting">("pause");

  useEffect(() => {
    const currentLine = animatedTaglines[currentIndex];
    let timeout = 0;

    if (phase === "typing") {
      if (text.length < currentLine.length) {
        timeout = window.setTimeout(
          () => setText(currentLine.slice(0, text.length + 1)),
          80,
        );
      } else {
        timeout = window.setTimeout(() => setPhase("pause"), 900);
      }
    } else if (phase === "pause") {
      timeout = window.setTimeout(() => setPhase("deleting"), 700);
    } else if (phase === "deleting") {
      if (text.length > 0) {
        timeout = window.setTimeout(
          () => setText(currentLine.slice(0, text.length - 1)),
          40,
        );
      } else {
        timeout = window.setTimeout(() => {
          setCurrentIndex((prev) => (prev + 1) % animatedTaglines.length);
          setPhase("typing");
        }, 120);
      }
    }

    return () => window.clearTimeout(timeout);
  }, [text, phase, currentIndex]);

  return (
    <p
      className="mt-4 max-w-xl font-serif-alt text-xl italic leading-relaxed text-muted-foreground sm:text-2xl"
      style={{ minHeight: "3rem" }}
      aria-live="polite"
    >
      <span>{text}</span>
      <span className="ml-1 inline-block text-gold/80 animate-[blinkCaret_1.2s_step-end_infinite]">
        |
      </span>
    </p>
  );
}

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KuralMind AI — Ancient Tamil wisdom for modern life" },
      {
        name: "description",
        content: "Describe your problem. Receive a 2000-year-old Thirukkural and an AI-guided reflection for the present moment.",
      },
      { property: "og:title", content: "KuralMind AI" },
      { property: "og:description", content: "Where 2000-year-old Tamil wisdom meets modern life." },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState("English");
  const [showScrollCue, setShowScrollCue] = useState(true);

  const [speechWords, setSpeechWords] = useState<string[]>([]);
  const [speechPhase, setSpeechPhase] = useState<'idle' | 'floating' | 'flying'>('idle');
  const pendingTextRef = useRef('');
  const flyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleTranscript = useCallback((text: string) => {
    // Save the finalized text
    pendingTextRef.current = text;

    // Populate the banner with these words if it isn't already populated
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length > 0) {
      setSpeechWords(words);
    }

    // Trigger the fly-into-textarea animation
    setSpeechPhase('flying');

    // After animation completes, commit text to query and reset
    const flyDuration = Math.min(words.length * 18, 120) + 280;
    if (flyTimerRef.current) clearTimeout(flyTimerRef.current);
    flyTimerRef.current = setTimeout(() => {
      setQuery((prev) => (prev ? prev + ' ' + pendingTextRef.current : pendingTextRef.current));
      setSpeechWords([]);
      setSpeechPhase('idle');
      pendingTextRef.current = '';
    }, flyDuration);
  }, []);

  const { isListening, toggleListening, isSupported, interimText } = useSpeech(handleTranscript, lang);

  // Textarea only shows finalized text — interim speech is shown in the floating tokens animation
  const displayValue = query;

  // Update the floating words band from live interimText while mic is active
  useEffect(() => {
    if (!isListening) {
      // If mic is stopped manually with no final transcript pending, clear
      if (speechPhase !== 'flying') {
        setSpeechWords([]);
        setSpeechPhase('idle');
      }
      return;
    }
    if (interimText && speechPhase !== 'flying') {
      const words = interimText.trim().split(/\s+/).filter(Boolean);
      if (words.length > 0) {
        setSpeechWords(words);
        setSpeechPhase('floating');
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interimText, isListening]);

  const [micAnimState, setMicAnimState] = useState<'idle' | 'listening' | 'stopping'>('idle');

  useEffect(() => {
    if (isListening && micAnimState !== 'listening') {
      setMicAnimState('listening');
    } else if (!isListening && micAnimState === 'listening') {
      setMicAnimState('stopping');
      const timer = setTimeout(() => {
        setMicAnimState((prev) => (prev === 'stopping' ? 'idle' : prev));
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isListening, micAnimState]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setShowScrollCue(false);
      } else {
        setShowScrollCue(true);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    navigate({ to: "/wisdom", search: { q, lang } });
  };

  return (
    <main className="brass-frame relative min-h-screen overflow-hidden">
      <DustParticles />

      {/* Soft AI atmosphere — restrained, not empty fillers */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gold/8 blur-[100px]" />
      <div className="pointer-events-none absolute bottom-1/4 right-0 h-[280px] w-[280px] translate-x-1/4 rounded-full bg-flame/6 blur-[90px]" />

      {/* Top bar — light glass, not a heavy capsule */}
      <header className="relative z-10 mx-auto mt-2 sm:mt-3 flex max-w-5xl items-center justify-between gap-1.5 sm:gap-4 rounded-2xl border border-gold/15 bg-black/30 px-3 py-2 sm:px-6 sm:py-3.5 backdrop-blur-md">
        <Link to="/" className="transition hover:opacity-90 shrink-0">
          <BrandLogo size={32} showWordmark />
        </Link>
        <nav className="hidden gap-6 lg:gap-8 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground md:flex">
          <Link to="/" className="hover:text-gold transition-colors">Home</Link>
          <Link to="/about" className="hover:text-gold transition-colors">About</Link>
        </nav>
        {/* Independent backend connectivity indicator for homepage */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0"><AuthMenu /><ConnectivityBadge /></div>
      </header>

      {/* Hero — brand + AI signal, denser than the old empty stack */}
      <section className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-6 pt-3 pb-8 text-center sm:pt-5">

        <div className="relative z-10 flex flex-col items-center">
          <BrandLogo size={120} />

          <p className="mt-4 inline-flex items-center gap-2 font-display text-[11px] tracking-[0.28em] text-gold/85">
            <Sparkles className="h-3 w-3 text-flame" />
            Sangam wisdom · AI clarity
          </p>
          <h1 className="mt-3 font-display text-5xl font-semibold text-foreground sm:text-6xl lg:text-7xl">
            Kural<span className="text-gold">Mind</span>
            <span className="text-muted-foreground"> AI</span>
          </h1>
          <AnimatedTagline />
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground/80 sm:text-base">
            Start with a brief sentence about your current moment — the lamp reads your feeling, not just the words.
          </p>
        </div>
        {/* Ancient input */}
        <form
          onSubmit={handleSubmit}
          className="relative mt-5 w-full max-w-3xl"
        >
          <div className="parchment-card p-1.5 shadow-2xl shadow-gold/10">
            <div
              className="relative rounded-md p-1"
              style={{ background: "oklch(0.82 0.06 75 / 0.5)" }}
            >
              <div className="relative">
                {/* Speech token particles — float while speaking, fly into textarea on pause */}
                {speechPhase !== 'idle' && (
                  <SpeechTokens words={speechWords} phase={speechPhase} />
                )}
                <textarea
                  value={displayValue}
                  onChange={(e) => setQuery(e.target.value)}
                  rows={3}
                  placeholder="Describe your problem… (English, Tamil, Hindi, Tanglish, Hinglish, Kannada, Malayalam, Telugu, Marathi, Mandarin Chinese, Danish, Italian, etc.)"
                  className="kural-textarea w-full resize-none bg-transparent px-5 pt-4 pb-12 font-serif-alt text-lg leading-relaxed focus:outline-none placeholder:text-ink/40 text-ink"
                  style={{ fontFamily: "var(--font-serif), var(--font-tamil)" }}
                />
                
                {isSupported && (
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`group absolute bottom-4 right-5 flex h-11 w-11 items-center justify-center rounded-full transition-all duration-300 outline-none ${
                      micAnimState === 'listening' 
                        ? "mic-happy-pop" 
                        : micAnimState === 'stopping' 
                          ? "mic-stop-pop" 
                          : "mic-floating"
                    }`}
                    title={isListening ? "Stop listening" : "Speak to the lamp"}
                  >
                    {/* Ripple effects when listening */}
                    {isListening && (
                      <>
                        <span className="absolute inset-0 rounded-full bg-flame/40 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]" />
                        <span className="absolute inset-[-4px] rounded-full border border-flame/30 animate-[ping_2.5s_cubic-bezier(0,0,0.2,1)_infinite]" />
                      </>
                    )}
                    
                    {/* Core button background */}
                    <div className={`relative z-10 flex h-full w-full items-center justify-center rounded-full transition-all duration-300 ${
                      isListening
                        ? "bg-gradient-to-br from-[#4a1c0d] to-[#2a1309] shadow-[0_0_20px_rgba(224,98,54,0.6),inset_0_2px_4px_rgba(255,255,255,0.1)] border border-flame/80 scale-105"
                        : "bg-gradient-to-br from-[#2a170b] to-[#140a04] shadow-[0_4px_15px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(212,175,55,0.25)] border border-gold/40 group-hover:border-gold/80 group-hover:shadow-[0_0_20px_rgba(212,175,55,0.35)] group-hover:scale-105"
                    }`}>
                      {isListening ? (
                        <AudioLines className="h-5 w-5 text-flame animate-pulse" />
                      ) : (
                        <Mic className="h-[18px] w-[18px] text-gold/80 group-hover:text-gold drop-shadow-sm transition-colors" />
                      )}
                    </div>
                  </button>
                )}
              </div>
              <div
                className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5"
                style={{ borderTop: "1px solid oklch(0.55 0.08 60 / 0.3)" }}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="font-display text-[10px] tracking-[0.22em] hidden sm:inline text-amber-950/70"
                  >
                    Inscribe query
                  </span>
                  {/* Mic button moved to textarea */}
                  <Select value={lang} onValueChange={setLang}>
                    <SelectTrigger className="h-7 w-[140px] border-amber-900/40 bg-stone-900/80 text-amber-100 hover:border-gold/60 focus:ring-gold/50 font-display text-[11px] tracking-wider uppercase">
                      <div className="flex items-center gap-1.5 truncate">
                        <Globe className="h-3 w-3 text-gold/80 shrink-0" />
                        <SelectValue placeholder="Language" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="border border-gold/35 bg-[#170c06]/98 text-amber-100 backdrop-blur-md shadow-2xl max-h-64 overflow-y-auto z-50">
                      {[
                        "English", "Tamil", "Hindi", "Bengali", "Tanglish", "Hinglish", 
                        "Kannada", "Malayalam", "Telugu", "Marathi",
                        "Mandarin Chinese", "Chinese", "Japanese", "Korean", 
                        "Danish", "Italian", "French", "German", 
                        "Urdu", "Swiss German", "Spanish", "Portuguese", "Brazilian", "Arabic", "Russian"
                      ].map((language) => (
                        <SelectItem
                          key={language}
                          value={language}
                          className="focus:bg-gold/20 focus:text-gold data-[state=checked]:text-gold data-[state=checked]:bg-gold/15 cursor-pointer py-1.5 text-[11px] uppercase tracking-wider font-display"
                        >
                          {language}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <button
                  type="submit"
                  className="btn-gold inline-flex items-center gap-2 rounded-md px-6 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.18em] shadow-lg"
                >
                  Seek Wisdom
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Prompt chips — soft AI pills, not bare text */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {[
            "I lost trust in a close friend",
            "Enakku career la romba confusion ah irukku",
            "I keep procrastinating",
            "How do I handle anger?",
          ].map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setQuery(p)}
              className="rounded-full border border-gold/20 bg-black/30 px-4 py-2 text-xs text-muted-foreground backdrop-blur-sm transition hover:border-gold/45 hover:bg-gold/10 hover:text-gold"
            >
              “{p}”
            </button>
          ))}
        </div>
      </section>

      {/* About — hybrid: soft panels, not empty glass clones */}
      <section
        id="about"
        className="relative z-10 mx-auto max-w-5xl border-t border-border/40 px-6 py-16"
      >
        <div className="mb-10 text-center">
          <h2 className="font-display text-3xl font-medium text-foreground sm:text-4xl">
            Ancient verse. <span className="text-gold italic">Intelligent</span> match.
          </h2>
          <p className="mt-3 mx-auto max-w-xl text-muted-foreground">
            We read the feeling in your words, then find the Kural that fits — with a reflection you can use today.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              t: "Ask in your voice",
              d: "English, Tamil, Hindi, Kannada, Malayalam, Telugu, Marathi, Mandarin Chinese, Danish, Italian, French, German, Spanish, and more. Plain words for real problems — no special phrasing needed.",
            },
            {
              t: "Receive a Kural",
              d: "AI maps the emotional shape of your moment to one verse from Valluvar’s 1330 couplets.",
            },
            {
              t: "Live it today",
              d: "A modern reflection plus small steps you can actually take before the day ends.",
            },
          ].map((b, i) => (
            <div
              key={b.t}
              className="relative overflow-hidden rounded-xl border border-gold/15 bg-black/25 p-6 backdrop-blur-sm transition hover:border-gold/35 hover:bg-black/35"
            >
              <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gold/10 blur-[40px]" />
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-gold/25 bg-gold/10 font-display text-[11px] tracking-[0.16em] text-gold">
                0{i + 1}
              </div>
              <h3 className="relative mt-5 font-display text-lg text-foreground">{b.t}</h3>
              <p className="relative mt-2 font-serif-alt text-sm leading-relaxed text-muted-foreground/90">
                {b.d}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Floating bottom scroll indicator */}
      {showScrollCue && (
        <div className="fixed bottom-3 sm:bottom-6 left-1/2 z-40 -translate-x-1/2 animate-bounce">
          <a
            onClick={(e) => {
              e.preventDefault();
              scrollToWithBounce("about");
            }}
            className="group inline-flex items-center gap-2 sm:gap-2.5 rounded-full border border-gold/40 bg-stone-950/90 px-3.5 sm:px-5 py-1.5 sm:py-2.5 font-display text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.15em] sm:tracking-[0.2em] text-[#fffbeb] shadow-lg backdrop-blur-md transition-all hover:bg-black/60 hover:border-gold hover:text-gold hover:scale-105 cursor-pointer"
            title="Scroll down for more details"
          >
            <span className="drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">Scroll for more details</span>
            <ChevronDown className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-gold transition-transform group-hover:translate-y-1 shrink-0" />
          </a>
        </div>
      )}

      {/* Footer */}
      <SiteFooter />
    </main>
  );
}
