import { useState, useEffect } from "react";
import { Check, Flame, Sparkles } from "lucide-react";
import { OilLamp } from "@/components/OilLamp";

interface WisdomJourneyStepperProps {
  query: string;
  isLoading: boolean;
}

function detectEmotionalTheme(q: string): string {
  const lower = q.toLowerCase();
  if (lower.includes("anger") || lower.includes("angry") || lower.includes("rage") || lower.includes("temper")) {
    return "Anger & Restraint (வெகுளாமை)";
  }
  if (lower.includes("anxious") || lower.includes("anxiety") || lower.includes("fear") || lower.includes("worry") || lower.includes("scared")) {
    return "Courage & Inner Peace (அஞ்சாமை)";
  }
  if (lower.includes("friend") || lower.includes("betray") || lower.includes("trust") || lower.includes("loyalty")) {
    return "Friendship & Loyalty (நட்பு)";
  }
  if (lower.includes("jealous") || lower.includes("envy") || lower.includes("compare") || lower.includes("comparison")) {
    return "Freedom from Envy (அழுக்காறாமை)";
  }
  if (lower.includes("work") || lower.includes("job") || lower.includes("struggle") || lower.includes("career") || lower.includes("fail") || lower.includes("hard work") || lower.includes("internship")) {
    return "Perseverance & Effort (ஆள்வினையுடைமை)";
  }
  if (lower.includes("love") || lower.includes("relationship") || lower.includes("heartbreak") || lower.includes("partner") || lower.includes("marriage")) {
    return "Loving Kindness (அன்புடைமை)";
  }
  if (lower.includes("truth") || lower.includes("honest") || lower.includes("lie") || lower.includes("cheat") || lower.includes("ethics")) {
    return "Truthfulness & Integrity (வாய்மை)";
  }
  if (lower.includes("money") || lower.includes("wealth") || lower.includes("greed") || lower.includes("rich") || lower.includes("poverty")) {
    return "Righteous Wealth (பொருட்பால்)";
  }
  if (lower.includes("time") || lower.includes("procrastinat") || lower.includes("delay") || lower.includes("focus")) {
    return "Timely Action & Wisdom (காலமறிதல்)";
  }
  return "Living Virtue & Mind (அறத்துப்பால்)";
}

export function WisdomJourneyStepper({ query, isLoading }: WisdomJourneyStepperProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const detectedTheme = detectEmotionalTheme(query);

  const steps = [
    {
      title: "Deciphering Emotional Intent",
      activeSubtitle: "Analyzing core tension, ethical dilemma & inner state…",
      doneSubtitle: `Emotional context identified: "${detectedTheme}"`,
    },
    {
      title: "Scanning 1,330 Sacred Verses",
      activeSubtitle: "Traversing Virtue (அறம்), Wealth (பொருள்) & Love (இன்பம்)…",
      doneSubtitle: "Cross-referenced matching chapters in Thirukkural",
    },
    {
      title: "Extracting Timeless Principles",
      activeSubtitle: "Bridging 2,000-year-old Tamil philosophy with modern life…",
      doneSubtitle: "Distilled universal ethical principle for your query",
    },
    {
      title: "Inscribing Reflection & Daily Action",
      activeSubtitle: "Crafting modern reflections, daily actions & contemplation…",
      doneSubtitle: "Ancient wisdom illuminated & ready to unveil",
    },
  ];

  // Stage progression timer (Paytm-like gradual roadmap progression)
  useEffect(() => {
    if (!isLoading) {
      setCurrentStep(4); // All complete
      return;
    }

    setCurrentStep(0);
    setElapsedSeconds(0);

    const stepTimers = [
      setTimeout(() => setCurrentStep(1), 1600),
      setTimeout(() => setCurrentStep(2), 3800),
      setTimeout(() => setCurrentStep(3), 6800),
    ];

    const interval = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);

    return () => {
      stepTimers.forEach(clearTimeout);
      clearInterval(interval);
    };
  }, [isLoading]);

  return (
    <section className="relative z-10 mx-auto mt-6 flex w-full max-w-2xl flex-col items-center px-4 sm:px-6">
      {/* Oil lamp with warm glowing aura */}
      <div className="relative mb-6">
        <div className="pointer-events-none absolute inset-0 scale-150 rounded-full bg-flame/15 blur-2xl" />
        <OilLamp size={88} />
      </div>

      {/* Roadmap Container Card */}
      <div className="w-full rounded-2xl border border-gold/25 bg-gradient-to-b from-[#181108]/90 via-[#120d06]/95 to-[#0a0704]/98 p-5 sm:p-8 backdrop-blur-md shadow-[0_16px_48px_rgba(0,0,0,0.8)]">
        {/* Card Header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-gold/15 pb-4">
          <div className="inline-flex items-center gap-2">
            <Flame className="h-4 w-4 animate-flame text-flame" />
            <span className="font-display text-[11px] uppercase tracking-[0.25em] text-gold/90 font-semibold">
              Wisdom Journey
            </span>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/20 bg-gold/5 px-2.5 py-0.5 text-[10px] uppercase tracking-wider text-gold/80 font-mono">
            <Sparkles className="h-3 w-3 text-gold animate-spin" />
            <span>
              {currentStep >= 4
                ? "Complete"
                : `Stage ${Math.min(currentStep + 1, 4)} of 4`}
            </span>
          </div>
        </div>

        {/* Paytm-style Vertical Roadmap Stepper */}
        <div className="space-y-0 relative">
          {steps.map((step, index) => {
            const isDone = currentStep > index;
            const isActive = currentStep === index;
            const isPending = currentStep < index;
            const isLast = index === steps.length - 1;

            return (
              <div key={step.title} className="relative flex items-start gap-4 sm:gap-5 pb-7 last:pb-1">
                {/* Connecting Track Line (unless last item) */}
                {!isLast && (
                  <div className="absolute left-[15px] top-[30px] bottom-0 w-[2px] -translate-x-1/2">
                    {/* Background faint track */}
                    <div className="h-full w-full bg-gold/15" />
                    {/* Active glowing fill */}
                    <div
                      className="absolute top-0 w-full transition-all duration-700 ease-out bg-gradient-to-b from-gold via-amber-400 to-amber-600 shadow-[0_0_8px_rgba(212,175,55,0.7)]"
                      style={{
                        height: isDone ? "100%" : isActive ? "45%" : "0%",
                      }}
                    />
                  </div>
                )}

                {/* Step Circle Node */}
                <div className="relative z-10 flex-shrink-0">
                  {isDone ? (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 via-gold to-yellow-600 text-[#120d06] shadow-[0_0_16px_rgba(212,175,55,0.85)] transition-transform duration-300 scale-100 animate-in zoom-in-75">
                      <Check className="h-4 w-4 stroke-[3]" />
                    </div>
                  ) : isActive ? (
                    <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-amber-400 bg-amber-950/80 shadow-[0_0_20px_rgba(245,158,11,0.9)] ring-4 ring-amber-500/25">
                      <span className="relative flex h-3 w-3">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />
                        <span className="relative inline-flex h-3 w-3 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,1)]" />
                      </span>
                    </div>
                  ) : (
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/20 bg-black/40 text-[11px] font-mono text-gold/40">
                      {index + 1}
                    </div>
                  )}
                </div>

                {/* Step Text Details */}
                <div className="flex-1 pt-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <h4
                      className={`text-sm sm:text-base transition-colors duration-300 ${
                        isDone
                          ? "font-semibold text-gold"
                          : isActive
                          ? "font-semibold text-amber-100"
                          : "font-normal text-muted-foreground/50"
                      }`}
                    >
                      {step.title}
                    </h4>

                    {/* Step Status Pill */}
                    {isDone && (
                      <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[9px] uppercase tracking-wider text-gold font-medium font-mono">
                        Done ✓
                      </span>
                    )}
                    {isActive && (
                      <span className="animate-pulse rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[9px] uppercase tracking-wider text-amber-300 font-mono">
                        In Progress…
                      </span>
                    )}
                  </div>

                  <p
                    className={`mt-1 font-serif-alt text-xs sm:text-[13px] leading-relaxed transition-all duration-300 ${
                      isDone
                        ? "text-gold/75 italic"
                        : isActive
                        ? "text-amber-200/90 italic"
                        : "text-muted-foreground/30"
                    }`}
                  >
                    {isDone ? step.doneSubtitle : step.activeSubtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Cold-start Reassurance banner if query takes longer than 8 seconds */}
        {elapsedSeconds >= 8 && (
          <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-950/30 p-3 text-center animate-in fade-in-50 duration-500">
            <p className="font-serif-alt text-xs italic text-amber-200/80">
              🪔 The sacred oil lamp is illuminating deeper scrolls from memory… your verse is arriving momentarily.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
