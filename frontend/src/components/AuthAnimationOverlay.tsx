import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, Sparkles, Scroll, Feather } from "lucide-react";
import { OilLamp } from "@/components/OilLamp";
import { DustParticles } from "@/components/DustParticles";

interface AuthAnimationOverlayProps {
  mode: "login" | "register" | "signin" | "signup" | "forgot" | "signout" | "logout";
  isSuccess?: boolean;
  successMessage?: string | null;
  onAnimationComplete?: () => void;
}

const LOADING_PHRASES = {
  login: [
    { tamil: "அறிவொளி ஏற்றப்படுகிறது...", english: "Igniting the Lamp of Wisdom..." },
    { tamil: "ஓலைச்சுவடி மீட்டெடுக்கப்படுகிறது...", english: "Retrieving your ancient reflections..." },
    { tamil: "தங்களின் திருக்குறள் தளம் தயார்...", english: "Preparing your manuscript room..." },
  ],
  signin: [
    { tamil: "அறிவொளி ஏற்றப்படுகிறது...", english: "Igniting the Lamp of Wisdom..." },
    { tamil: "ஓலைச்சுவடி மீட்டெடுக்கப்படுகிறது...", english: "Retrieving your ancient reflections..." },
    { tamil: "தங்களின் திருக்குறள் தளம் தயார்...", english: "Preparing your manuscript room..." },
  ],
  register: [
    { tamil: "புதிய சுவடி பொறிக்கப்படுகிறது...", english: "Etching your name in golden ink..." },
    { tamil: "திருவள்ளுவர் அருள் கூடுகிறது...", english: "Awakening Thiruvalluvar's guidance..." },
    { tamil: "அறத்தின் வழியில் கணக்கு உருவாகிறது...", english: "Creating your account in virtue..." },
  ],
  signup: [
    { tamil: "புதிய சுவடி பொறிக்கப்படுகிறது...", english: "Etching your name in golden ink..." },
    { tamil: "திருவள்ளுவர் அருள் கூடுகிறது...", english: "Awakening Thiruvalluvar's guidance..." },
    { tamil: "அறத்தின் வழியில் கணக்கு உருவாகிறது...", english: "Creating your account in virtue..." },
  ],
  forgot: [
    { tamil: "கடவுச்சொல் மீட்டமைக்கப்படுகிறது...", english: "Preparing password reset instructions..." },
    { tamil: "மின்னஞ்சல் இணைப்பு சரிபார்க்கப்படுகிறது...", english: "Verifying your email address..." },
  ],
  signout: [
    { tamil: "சுவடிகள் பத்திரமாக மூடப்படுகின்றன...", english: "Closing your manuscript scroll..." },
    { tamil: "அறிவொளி அமைதியடைகிறது...", english: "Blowing out the lamp flame gently..." },
    { tamil: "நன்றி! மீண்டும் வருக...", english: "Farewell! Until we reflect again..." },
  ],
  logout: [
    { tamil: "சுவடிகள் பத்திரமாக மூடப்படுகின்றன...", english: "Closing your manuscript scroll..." },
    { tamil: "அறிவொளி அமைதியடைகிறது...", english: "Blowing out the lamp flame gently..." },
    { tamil: "நன்றி! மீண்டும் வருக...", english: "Farewell! Until we reflect again..." },
  ],
};

export function AuthAnimationOverlay({
  mode,
  isSuccess = false,
  successMessage,
  onAnimationComplete,
}: AuthAnimationOverlayProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const phrases = LOADING_PHRASES[mode] || LOADING_PHRASES.login;
  const isSignupMode = mode === "register" || mode === "signup";
  const isSignOutMode = mode === "signout" || mode === "logout";

  useEffect(() => {
    if (isSuccess) return;
    const interval = setInterval(() => {
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [isSuccess, phrases.length]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-stone-950/95 p-6 backdrop-blur-md text-center animate-ink-reveal overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={isSuccess ? "Authentication Success" : "Authenticating"}
    >
      {/* Floating Gold Dust Particles */}
      <DustParticles count={35} />

      {/* Background Ambient Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[450px] w-[450px] rounded-full bg-gold/15 blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[280px] w-[280px] rounded-full bg-amber-600/10 blur-[80px] pointer-events-none" />

      {/* Main Content Container */}
      <div className="relative z-10 flex flex-col items-center max-w-sm w-full mx-auto">
        
        {/* Animated Lamp & Glowing Orbital Ring Frame */}
        <div className="relative mb-8 flex items-center justify-center">
          {/* Orbital Gold Ring */}
          <div
            className={`absolute h-40 w-40 rounded-full border border-gold/30 border-t-gold border-r-amber-400 shadow-[0_0_25px_rgba(212,175,55,0.4)] ${
              isSuccess ? "scale-110 border-gold/80 shadow-[0_0_40px_rgba(212,175,55,0.6)] transition-all duration-700" : "animate-[spin_4s_linear_infinite]"
            }`}
          />

          {/* Secondary Pulse Ring */}
          <div
            className={`absolute h-48 w-48 rounded-full border border-gold/15 ${
              isSuccess ? "scale-125 opacity-0 transition-all duration-700" : "animate-ping opacity-25"
            }`}
          />

          {/* Central Animated Oil Lamp or Success Seal */}
          <div className="relative z-10 flex items-center justify-center p-6 rounded-full bg-stone-950/90 border border-gold/40 shadow-[0_0_40px_rgba(212,175,55,0.3)] backdrop-blur-md">
            {!isSuccess ? (
              <div className="relative">
                <OilLamp size={72} />
                {/* Floating Quill / Feather Sparkle Badge */}
                <div className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-gradient-to-r from-gold to-amber-500 text-stone-950 shadow-md animate-bounce">
                  {isSignupMode ? <Feather className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center animate-bounce">
                <div className="rounded-full bg-gold/20 p-3 border border-gold/60 shadow-[0_0_30px_rgba(212,175,55,0.6)]">
                  <CheckCircle2 className="h-12 w-12 text-gold" />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Status Text */}
        {!isSuccess ? (
          <div className="space-y-3 w-full">
            <h3 className="font-display text-lg sm:text-xl font-bold tracking-[0.2em] text-gold uppercase drop-shadow-sm">
              {mode === "forgot" ? "Resetting Password" : isSignOutMode ? "Signing Out" : isSignupMode ? "Creating Account" : "Signing In"}
            </h3>

            {/* Tamil Phrase */}
            <p className="font-tamil text-base font-semibold text-amber-100/90 min-h-[28px] transition-all duration-500 ease-in-out">
              {phrases[phraseIndex].tamil}
            </p>

            {/* English Subtitle */}
            <p className="font-serif text-xs italic text-amber-200/60 min-h-[20px] transition-all duration-500 ease-in-out">
              {phrases[phraseIndex].english}
            </p>

            {/* Themed Shimmer Progress Bar */}
            <div className="pt-4 flex flex-col items-center justify-center gap-2">
              <div className="relative h-1.5 w-48 overflow-hidden rounded-full border border-gold/30 bg-stone-900/90 shadow-inner">
                <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-amber-600 via-gold to-yellow-200 shadow-[0_0_12px_rgba(212,175,55,0.8)] animate-shimmer-fast" />
              </div>
              <span className="font-mono text-[10px] tracking-widest text-gold/60 uppercase">
                KuralMind AI • Wisdom Engine
              </span>
            </div>
          </div>
        ) : (
          /* Success Card */
          <div className="space-y-3 w-full animate-scroll-unfold">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-gold/40 bg-stone-900/80 text-gold font-display text-[10px] font-bold tracking-widest uppercase shadow-[0_0_15px_rgba(212,175,55,0.2)]">
              <Scroll className="h-3 w-3 text-gold" />
              <span>{isSignOutMode ? "Wisdom Preserved" : isSignupMode ? "Account Created" : "Wisdom Connected"}</span>
            </div>

            <h3 className="font-display text-xl sm:text-2xl font-bold tracking-wide text-gold uppercase drop-shadow">
              {isSignOutMode ? "Signed Out Safely" : isSignupMode ? "Welcome to KuralMind AI!" : "Welcome Back!"}
            </h3>

            <p className="font-serif text-xs sm:text-sm text-amber-100/90 leading-relaxed max-w-xs mx-auto">
              {successMessage || (isSignOutMode ? "Your session has been safely closed." : isSignupMode ? "Your account has been successfully created." : "You have been successfully signed in.")}
            </p>

            <p className="font-tamil text-xs text-gold/80 italic pt-1">
              {isSignOutMode ? "“செயற்கரிய செய்வார் பெரியர்” — குறள் 26" : "“அறிவு அற்றம் காக்கும் கருவி” — குறள் 421"}
            </p>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
