import { useState } from "react";
import { X, Lock, Mail, User, Eye, EyeOff, Sparkles, CheckCircle2 } from "lucide-react";
import { OilLamp } from "@/components/OilLamp";
import { useAuth } from "@/hooks/use-auth";
import { AuthAnimationOverlay } from "@/components/AuthAnimationOverlay";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: "login" | "register";
  onSuccess?: () => void;
}

export function AuthModal({ isOpen, onClose, initialMode = "login", onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const { login, register, isLoading, error } = useAuth();

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg(null);
    setIsAnimating(true);

    try {
      if (mode === "login") {
        await login(email, password);
        setSuccessMsg("Welcome back to KuralMind AI!");
      } else {
        await register(name, email, password);
        setSuccessMsg("Account created successfully!");
      }

      setTimeout(() => {
        setIsAnimating(false);
        onClose();
        if (onSuccess) onSuccess();
      }, 1500);
    } catch {
      setIsAnimating(false);
      // Error handles inside hook
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-ink-reveal">
      {(isAnimating || isLoading) && (
        <AuthAnimationOverlay
          mode={mode}
          isSuccess={!!successMsg}
          successMessage={successMsg}
        />
      )}
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-gold/40 bg-stone-950/95 p-6 sm:p-8 text-amber-100 shadow-[0_25px_60px_rgba(0,0,0,0.95),0_0_50px_rgba(212,175,55,0.3)]">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 rounded-full border border-gold/30 bg-stone-900/80 p-2 text-gold transition hover:bg-gold/20 hover:scale-105 cursor-pointer"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Modal Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="mb-2 p-3 rounded-full border border-gold/40 bg-gradient-to-b from-[#2a170b] to-[#140a04] shadow-md">
            <OilLamp size={32} />
          </div>
          <h2 className="font-display text-xl font-bold tracking-[0.15em] text-gold uppercase">
            {mode === "login" ? "Sign In to Wisdom" : "Begin Your Journey"}
          </h2>
          <p className="mt-1 font-serif text-xs text-amber-200/70">
            {mode === "login"
              ? "Access your saved Thirukkural reflections and chat history across devices."
              : "Create an account to preserve your conversations with the Lamp."}
          </p>
        </div>

        {/* Mode Switcher Tabs */}
        <div className="mb-6 flex rounded-xl border border-gold/20 bg-stone-900/60 p-1">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setSuccessMsg(null);
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-display font-semibold uppercase tracking-wider transition ${
              mode === "login"
                ? "bg-gradient-to-r from-gold/30 to-amber-500/30 text-gold border border-gold/40 shadow-sm"
                : "text-amber-200/60 hover:text-gold"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setSuccessMsg(null);
            }}
            className={`flex-1 rounded-lg py-2 text-xs font-display font-semibold uppercase tracking-wider transition ${
              mode === "register"
                ? "bg-gradient-to-r from-gold/30 to-amber-500/30 text-gold border border-gold/40 shadow-sm"
                : "text-amber-200/60 hover:text-gold"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Success Alert */}
        {successMsg && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 p-3 text-xs text-amber-200 animate-fade-in">
            <CheckCircle2 className="h-4 w-4 text-gold shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Error Alert */}
        {error && !successMsg && (
          <div className="mb-4 rounded-xl border border-red-500/40 bg-red-950/40 p-3 text-xs text-red-300 animate-fade-in">
            <span>{error}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div>
              <label className="mb-1 block font-display text-[10px] uppercase tracking-wider text-amber-200/80">
                Full Name
              </label>
              <div className="relative flex items-center">
                <User className="absolute left-3 h-4 w-4 text-gold/60" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Thiruvalluvar"
                  className="w-full rounded-xl border border-gold/30 bg-stone-900/80 py-2.5 pl-10 pr-4 text-xs text-amber-100 placeholder-amber-200/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block font-display text-[10px] uppercase tracking-wider text-amber-200/80">
              Email Address
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3 h-4 w-4 text-gold/60" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your.email@kuralmind.ai"
                className="w-full rounded-xl border border-gold/30 bg-stone-900/80 py-2.5 pl-10 pr-4 text-xs text-amber-100 placeholder-amber-200/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-display text-[10px] uppercase tracking-wider text-amber-200/80">
              Password
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 h-4 w-4 text-gold/60" />
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-gold/30 bg-stone-900/80 py-2.5 pl-10 pr-10 text-xs text-amber-100 placeholder-amber-200/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-gold/60 hover:text-gold"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-gold bg-gradient-to-r from-amber-500 to-gold py-3 text-xs font-display font-bold uppercase tracking-wider text-stone-950 shadow-[0_0_20px_rgba(212,175,55,0.4)] transition hover:brightness-110 hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-stone-950" />
            <span>{isLoading ? "Processing..." : mode === "login" ? "Sign In" : "Create Account"}</span>
          </button>
        </form>

        <p className="mt-4 text-center font-serif text-[11px] text-amber-200/50">
          By continuing, you agree to KuralMind AI's Privacy Policy & Terms of Wisdom.
        </p>
      </div>
    </div>
  );
}
