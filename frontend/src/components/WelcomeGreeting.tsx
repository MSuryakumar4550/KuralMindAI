import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Sparkles, ScrollText, X } from "lucide-react";

export function WelcomeGreeting() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const [isVisible, setIsVisible] = useState(false);
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    if (isLoading || !isAuthenticated || !user) return;

    // Check if we already greeted the user in this session
    const hasGreeted = sessionStorage.getItem("kuralmind_greeted");
    if (!hasGreeted) {
      // Slight delay after entering to feel more natural and curious
      const showTimer = setTimeout(() => {
        setIsRendered(true);
        // Small delay to trigger animation after mount
        setTimeout(() => setIsVisible(true), 50);
        sessionStorage.setItem("kuralmind_greeted", "true");
        
        // Auto-hide after 7 seconds
        setTimeout(() => {
          setIsVisible(false);
          // Unmount after animation finishes
          setTimeout(() => setIsRendered(false), 1000);
        }, 7000);
      }, 1000); 

      return () => clearTimeout(showTimer);
    }
  }, [isAuthenticated, user, isLoading]);

  if (!isRendered || !user) return null;

  return (
    <div 
      className={`fixed top-20 right-4 sm:top-24 sm:right-8 z-50 transition-all duration-1000 ease-in-out transform ${
        isVisible ? "translate-x-0 opacity-100" : "translate-x-12 opacity-0"
      }`}
    >
      <div className="relative group cursor-default">
        {/* Ambient Glow */}
        <div className="absolute inset-0 bg-gold/15 blur-2xl rounded-2xl opacity-60 group-hover:opacity-100 transition-opacity duration-1000 animate-pulse" />
        
        {/* Content Box */}
        <div className="relative flex items-center gap-4 bg-stone-950/95 backdrop-blur-xl border border-gold/40 shadow-[0_0_25px_rgba(212,175,55,0.25)] rounded-2xl p-4 pr-10 min-w-[280px] max-w-[340px] overflow-hidden">
          
          {/* Decorative Corner Lines */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-gold/30 rounded-tl-2xl pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-gold/30 rounded-br-2xl pointer-events-none" />

          {/* Icon */}
          <div className="w-11 h-11 shrink-0 rounded-full bg-gold/10 flex items-center justify-center border border-gold/30 animate-[pulse_3s_ease-in-out_infinite] shadow-[0_0_15px_rgba(212,175,55,0.2)]">
            <ScrollText className="w-5 h-5 text-gold" />
          </div>

          {/* Text */}
          <div className="flex flex-col">
            <p className="font-display text-[10px] uppercase tracking-widest text-gold flex items-center gap-1.5 drop-shadow-md">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Wisdom Connected
            </p>
            <p className="font-serif text-amber-100/90 text-[13px] leading-relaxed mt-1">
              Welcome back, <span className="text-gold font-semibold tracking-wide">{user.name}</span>. The ancient leaves await your curiosity...
            </p>
          </div>

          {/* Close button */}
          <button 
            onClick={() => {
              setIsVisible(false);
              setTimeout(() => setIsRendered(false), 1000);
            }}
            className="absolute top-3 right-3 p-1.5 text-gold/40 hover:text-gold hover:bg-gold/10 rounded-full transition-all cursor-pointer"
            title="Dismiss"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
