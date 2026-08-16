import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { X, History, LogIn, UserPlus } from "lucide-react";
import { OilLamp } from "@/components/OilLamp";
import { DustParticles } from "@/components/DustParticles";

interface HistoryPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HistoryPromptModal({
  isOpen,
  onClose,
}: HistoryPromptModalProps) {
  if (!isOpen || typeof window === "undefined") return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-ink-reveal overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Sign In Required for History"
    >
      {/* Background Dust Particles */}
      <DustParticles count={25} />

      {/* Ambient Glows */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[350px] w-[350px] rounded-full bg-gold/15 blur-[100px] pointer-events-none animate-pulse" />

      {/* Modal Container */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-gold/40 bg-stone-950/95 p-6 sm:p-8 text-amber-100 shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_50px_rgba(212,175,55,0.3)] text-center">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full border border-gold/30 bg-stone-900/80 p-2 text-gold transition hover:bg-gold/20 hover:scale-105 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Lamp Header */}
        <div className="flex flex-col items-center mb-5">
          <div className="relative mb-3 p-3.5 rounded-full border border-gold/40 bg-gradient-to-b from-[#2a170b] to-[#140a04] shadow-[0_0_25px_rgba(212,175,55,0.3)]">
            <OilLamp size={44} />
            <div className="absolute -bottom-1 -right-1 p-1.5 rounded-full bg-gold text-stone-950 shadow-md">
              <History className="h-3.5 w-3.5" />
            </div>
          </div>

          <p className="font-display text-[10px] font-bold tracking-[0.25em] text-gold uppercase">
            KURALMIND AI WISDOM VAULT
          </p>

          <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold tracking-wide text-gold uppercase drop-shadow-sm">
            Sign In to Access History
          </h2>

          <p className="mt-1 font-tamil text-xs text-gold/80 italic">
            “அறத்தின் ஊங்கு ஆக்கமும் இல்லை”
          </p>
        </div>

        {/* Message */}
        <div className="mb-6 rounded-xl border border-gold/20 bg-stone-900/70 p-4 text-xs font-serif leading-relaxed text-amber-200/90 shadow-inner">
          <p>
            Kindly sign in or create an account to preserve and access your past chat history, saved Thirukkural reflections, and personal wisdom across all your devices.
          </p>
        </div>

        {/* Action Buttons linking directly to dedicated pages */}
        <div className="space-y-3">
          <Link
            to="/signin"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold bg-gradient-to-r from-amber-500 to-gold py-3 text-xs font-display font-bold uppercase tracking-wider text-stone-950 shadow-[0_0_20px_rgba(212,175,55,0.4)] transition hover:brightness-110 hover:scale-[1.01] cursor-pointer"
          >
            <LogIn className="h-4 w-4 text-stone-950" />
            <span>Sign In to Your Account</span>
          </Link>

          <Link
            to="/signup"
            onClick={onClose}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold/40 bg-stone-900/80 py-3 text-xs font-display font-bold uppercase tracking-wider text-gold transition hover:bg-gold/20 hover:border-gold cursor-pointer"
          >
            <UserPlus className="h-4 w-4 text-gold" />
            <span>Create New Account</span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="pt-1 text-[11px] font-serif text-amber-200/50 hover:text-amber-200 transition cursor-pointer underline underline-offset-4"
          >
            Continue Browsing as Guest
          </button>
        </div>

      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
