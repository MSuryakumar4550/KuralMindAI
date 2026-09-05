import { useState, useEffect } from "react";
import { Check, Flame, Sparkles, BookOpen } from "lucide-react";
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

const SAGE_REFLECTIONS = [
  {
    topic: "Universal Ethics",
    tamil: "அகர முதல எழுத்தெல்லாம் ஆதி பகவன் முதற்றே உலகு.",
    text: "Tirukkural contains 1,330 couplets across 133 chapters — yet it does not mention any religion, caste, or king, making it humanity's universal guide.",
  },
  {
    topic: "Seven Sacred Words",
    tamil: "கற்க கசடறக் கற்பவை கற்றபின் நிற்க அதற்குத் தக.",
    text: "Valluvar crafted every single verse with exactly seven words — four words on the upper line and three words on the lower line.",
  },
  {
    topic: "The Three Books",
    tamil: "அறன்வரூஉம் இன்பமே இன்பம் மற்றெல்லாம் புறன்வரூஉம் பொய்புகழ்.",
    text: "Thiruvalluvar organized life into 3 timeless realms: Aram (Virtue & Duty), Porul (Wealth & Politics), and Inbam (Love & Life).",
  },
  {
    topic: "World Heritage",
    tamil: "எப்பொருள் யார்யார்வாய்க் கேட்பினும் அப்பொருள் மெய்ப்பொருள் காண்ப தறிவு.",
    text: "First translated into Latin in 1730, Tirukkural is now translated into over 40 global languages as an enduring masterpiece of moral wisdom.",
  },
  {
    topic: "Unyielding Effort",
    tamil: "தெய்வத்தான் ஆகா தெனினும் முயற்சிதன் மெய்வருத்தக் கூலி தரும்.",
    text: "“Even when fate seems unkind, sincere and tireless effort will always yield its rightful reward.” — Kural 619",
  },
  {
    topic: "Gentle Speech",
    tamil: "இனிய உளவாக இன்னாத கூறல் கனியிருப்பக் காய்கவர்ந் தற்று.",
    text: "“Speaking harsh words when kind words exist is like choosing bitter raw fruit when sweet ripe fruit is at hand.” — Kural 100",
  },
];

export function WisdomJourneyStepper({ query, isLoading }: WisdomJourneyStepperProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [reflectionIndex, setReflectionIndex] = useState(0);
  const [isFading, setIsFading] = useState(false);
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

  // Stage progression timer
  useEffect(() => {
    if (!isLoading) {
      setCurrentStep(4);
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

  // Rotate sage reflections every 4 seconds with smooth fade
  useEffect(() => {
    if (!isLoading) return;

    const factTimer = setInterval(() => {
      setIsFading(true);
      setTimeout(() => {
        setReflectionIndex((prev) => (prev + 1) % SAGE_REFLECTIONS.length);
        setIsFading(false);
      }, 300);
    }, 4000);

    return () => clearInterval(factTimer);
  }, [isLoading]);

  const activeReflection = SAGE_REFLECTIONS[reflectionIndex];

  return (
    <div className="relative w-full overflow-hidden py-4">
      {/* Background Ambient Tamil Script Watermarks on Left and Right (Fills desktop empty spaces) */}
      <aside
        aria-hidden="true"
        className="pointer-events-none hidden xl:flex fixed left-4 2xl:left-12 top-1/2 -translate-y-1/2 w-64 flex-col gap-8 opacity-[0.06] select-none text-left z-0 transition-opacity duration-1000"
      >
        <div className="space-y-1">
          <p className="font-display text-[9px] uppercase tracking-[0.25em] text-gold">குறள் 1</p>
          <p className="font-tamil text-sm leading-relaxed text-gold">அகர முதல எழுத்தெல்லாம் ஆதி பகவன் முதற்றே உலகு.</p>
        </div>
        <div className="space-y-1">
          <p className="font-display text-[9px] uppercase tracking-[0.25em] text-gold">குறள் 391</p>
          <p className="font-tamil text-sm leading-relaxed text-gold">கற்க கசடறக் கற்பவை கற்றபின் நிற்க அதற்குத் தக.</p>
        </div>
        <div className="space-y-1">
          <p className="font-display text-[9px] uppercase tracking-[0.25em] text-gold">குறள் 69</p>
          <p className="font-tamil text-sm leading-relaxed text-gold">ஈன்ற பொழுதின் பெரிதுவக்கும் தன்மகனைச் சான்றோன் எனக்கேட்ட தாய்.</p>
        </div>
      </aside>

      <aside
        aria-hidden="true"
        className="pointer-events-none hidden xl:flex fixed right-4 2xl:right-12 top-1/2 -translate-y-1/2 w-64 flex-col gap-8 opacity-[0.06] select-none text-right z-0 transition-opacity duration-1000"
      >
        <div className="space-y-1">
          <p className="font-display text-[9px] uppercase tracking-[0.25em] text-gold">குறள் 423</p>
          <p className="font-tamil text-sm leading-relaxed text-gold">எப்பொருள் யார்யார்வாய்க் கேட்பினும் அப்பொருள் மெய்ப்பொருள் காண்ப தறிவு.</p>
        </div>
        <div className="space-y-1">
          <p className="font-display text-[9px] uppercase tracking-[0.25em] text-gold">குறள் 619</p>
          <p className="font-tamil text-sm leading-relaxed text-gold">தெய்வத்தான் ஆகா தெனினும் முயற்சிதன் மெய்வருத்தக் கூலி தரும்.</p>
        </div>
        <div className="space-y-1">
          <p className="font-display text-[9px] uppercase tracking-[0.25em] text-gold">குறள் 72</p>
          <p className="font-tamil text-sm leading-relaxed text-gold">அன்பிலார் எல்லாம் தமக்குரியர் அன்புடையார் என்பும் உரியர் பிறர்க்கு.</p>
        </div>
      </aside>

      {/* Main Central Luxury Wisdom Sanctuary Card */}
      <section className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-4 sm:px-6">
        <div className="w-full rounded-3xl border border-gold/30 bg-gradient-to-b from-[#1b1209]/95 via-[#130d07]/98 to-[#0b0804]/98 p-6 sm:p-8 backdrop-blur-xl shadow-[0_0_60px_rgba(212,175,55,0.1),0_24px_64px_rgba(0,0,0,0.85)] transition-all duration-500">
          
          {/* Centered Glowing Oil Lamp */}
          <div className="relative mb-5 flex flex-col items-center justify-center">
            <div className="pointer-events-none absolute -top-2 scale-150 h-32 w-32 rounded-full bg-flame/20 blur-3xl" />
            <OilLamp size={92} />
          </div>

          {/* Stepper Card Header */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-gold/15 pb-4">
            <div className="inline-flex items-center gap-2">
              <Flame className="h-4 w-4 animate-flame text-flame" />
              <span className="font-display text-xs uppercase tracking-[0.25em] text-gold/90 font-semibold">
                The Wisdom Journey
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-gold/25 bg-gold/10 px-3 py-0.5 text-[10px] uppercase tracking-wider text-gold font-mono shadow-[0_0_12px_rgba(212,175,55,0.15)]">
              <Sparkles className="h-3 w-3 text-gold animate-spin" />
              <span>
                {currentStep >= 4 ? "Ready" : `Stage ${Math.min(currentStep + 1, 4)} of 4`}
              </span>
            </div>
          </div>

          {/* Vertical Roadmap Stepper */}
          <div className="space-y-0 relative">
            {steps.map((step, index) => {
              const isDone = currentStep > index;
              const isActive = currentStep === index;
              const isLast = index === steps.length - 1;

              return (
                <div key={step.title} className="relative flex items-start gap-4 sm:gap-5 pb-6 last:pb-2">
                  {/* Connecting Track Line */}
                  {!isLast && (
                    <div className="absolute left-[15px] top-[28px] bottom-0 w-[2px] -translate-x-1/2">
                      <div className="h-full w-full bg-gold/15" />
                      <div
                        className="absolute top-0 w-full transition-all duration-700 ease-out bg-gradient-to-b from-gold via-amber-400 to-amber-600 shadow-[0_0_8px_rgba(212,175,55,0.7)]"
                        style={{
                          height: isDone ? "100%" : isActive ? "50%" : "0%",
                        }}
                      />
                    </div>
                  )}

                  {/* Step Node Icon */}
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

                      {isDone && (
                        <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[9px] uppercase tracking-wider text-gold font-medium font-mono">
                          Done ✓
                        </span>
                      )}
                      {isActive && (
                        <span className="animate-pulse rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[9px] uppercase tracking-wider text-amber-300 font-mono">
                          Seeking…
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

          {/* Ornamental Gold Divider with Diamond */}
          <div className="relative my-6 flex items-center justify-center">
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
            <div className="absolute bg-[#130d07] px-3 font-serif text-xs text-gold/60">
              ✦
            </div>
          </div>

          {/* "While the Sage Reflects..." Rotating Trivia Capsule */}
          <div className="relative overflow-hidden rounded-2xl border border-gold/20 bg-[#0f0a05]/80 p-4 sm:p-5 backdrop-blur-sm shadow-[inset_0_1px_8px_rgba(0,0,0,0.6)]">
            <div className="flex items-center justify-center gap-2 mb-2">
              <BookOpen className="h-3.5 w-3.5 text-gold/70" />
              <span className="font-display text-[10px] uppercase tracking-[0.25em] text-gold/80 font-medium">
                While the Sage Reflects
              </span>
              <span className="text-gold/40 text-xs">•</span>
              <span className="text-[10px] text-amber-300/70 font-mono uppercase tracking-wider">
                {activeReflection.topic}
              </span>
            </div>

            <div
              className={`transition-all duration-300 transform ${
                isFading ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
              }`}
            >
              <p className="font-serif-alt text-center text-xs sm:text-sm text-stone-300 italic leading-relaxed">
                “{activeReflection.text}”
              </p>
              {activeReflection.tamil && (
                <p className="mt-2 text-center font-tamil text-xs text-gold/60">
                  {activeReflection.tamil}
                </p>
              )}
            </div>
          </div>

          {/* Cold-start Reassurance banner if query takes longer than 8 seconds */}
          {elapsedSeconds >= 8 && (
            <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-950/40 p-3 text-center animate-in fade-in-50 duration-500 shadow-[0_0_20px_rgba(245,158,11,0.1)]">
              <p className="font-serif-alt text-xs italic text-amber-200/90">
                🪔 The sacred oil lamp is illuminating deeper scrolls from memory… your verse is arriving momentarily.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
