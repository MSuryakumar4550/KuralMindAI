import { Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Loader2, Mail, Lock, User, Eye, EyeOff, Sparkles, ArrowLeft, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { BrandLogo } from "@/components/BrandLogo";
import { triggerFastLoader } from "@/components/PageLoader";
import { AuthAnimationOverlay } from "@/components/AuthAnimationOverlay";
import { sendEmailJSOTP, sendEmailJSWelcome, generateOTP, sendEmailJSPasswordReset } from "@/lib/emailjs";
import tiruvalluvarImg from "@/assets/Tiruvalluvar.jpeg";

type Mode = "signin" | "signup" | "forgot";

export function AuthScreen({ mode }: { mode: Mode }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState("");
  const [localError, setLocalError] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // OTP Verification State
  const [otpStep, setOtpStep] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [enteredOtp, setEnteredOtp] = useState(["", "", "", "", "", ""]);
  const [resendTimer, setResendTimer] = useState(0);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isOtpVerified, setIsOtpVerified] = useState(false);

  // New Password State for Forgot Password Reset
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);

  const { login, register, isLoading: isSubmitting, error: authError } = useAuth();

  const isForgot = mode === "forgot";
  const isSignup = mode === "signup";
  const title = isForgot
    ? otpStep ? "Verify Password Reset Code" : "Reset your password"
    : isSignup
      ? otpStep ? "Verify Email Address" : "Create your account"
      : "Welcome back";

  // Resend timer countdown
  useEffect(() => {
    let timerId: any;
    if (otpStep && resendTimer > 0) {
      timerId = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [otpStep, resendTimer]);

  const handleSendOtp = async () => {
    if (!email || (isSignup && !name)) {
      setLocalError("Please enter your name and email address to receive an OTP code.");
      return;
    }

    setIsSendingOtp(true);
    setNotice("");
    setLocalError("");

    try {
      const API_BASE_URL = import.meta.env.VITE_API_URL || "https://kural-backend-56ij.onrender.com/api";
      const checkRes = await fetch(`${API_BASE_URL}/auth/check-email?email=${encodeURIComponent(email)}`);
      
      if (!checkRes.ok) {
        setLocalError("Unable to verify email status at this time.");
        setIsSendingOtp(false);
        return;
      }
      
      const checkData = await checkRes.json();
      const exists = checkData.exists === true;

      if (isSignup && exists) {
        setLocalError("An account with this email already exists.");
        setIsSendingOtp(false);
        return;
      }

      if (isForgot && !exists) {
        setLocalError("No account found with this email.");
        setIsSendingOtp(false);
        return;
      }
    } catch (err) {
      // If backend is unreachable, we will just proceed to send OTP anyway to not block the user entirely
      console.warn("Could not verify email existence, proceeding with OTP");
    }

    const newCode = generateOTP();
    setGeneratedOtp(newCode);

    try {
      await sendEmailJSOTP(email, name || "User", newCode, isForgot ? "reset" : "signup");
      setOtpStep(true);
      setIsOtpVerified(false);
      setEnteredOtp(["", "", "", "", "", ""]);
      setResendTimer(60);
      setNotice(`A 6-digit OTP security code has been sent to ${email}.`);
    } catch (err: any) {
      setLocalError(err?.message || "Failed to send OTP email. Please try again.");
    } finally {
      setIsSendingOtp(false);
    }
  };

  const checkOtpVerification = (otpArray: string[]) => {
    const code = otpArray.join("");
    if (code.length === 6) {
      // Use the latest generatedOtp from the state
      if (code === generatedOtp) {
        setIsOtpVerified(true);
        setNotice("OTP Verified Successfully! You can now reset your password.");
      } else {
        setIsOtpVerified(false);
        setLocalError("Invalid 6-digit OTP code.");
      }
    } else {
      setIsOtpVerified(false);
    }
  };

  const handleOtpDigitChange = (index: number, val: string) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...enteredOtp];
    newOtp[index] = val.slice(-1);
    setEnteredOtp(newOtp);

    if (val && index < 5) {
      const nextEl = document.getElementById(`otp-digit-${index + 1}`);
      nextEl?.focus();
    }
    
    // Defer check to ensure state aligns, or pass newOtp directly
    setTimeout(() => checkOtpVerification(newOtp), 0);
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !enteredOtp[index] && index > 0) {
      const prevEl = document.getElementById(`otp-digit-${index - 1}`);
      prevEl?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pasted)) {
      const newOtp = pasted.split("");
      setEnteredOtp(newOtp);
      setTimeout(() => checkOtpVerification(newOtp), 0);
      const lastEl = document.getElementById("otp-digit-5");
      lastEl?.focus();
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setNotice("");
    setLocalError("");
    triggerFastLoader(800);

    // --- SIGN IN FLOW ---
    if (mode === "signin") {
      if (!email) {
        setLocalError("Please enter your email address.");
        return;
      }
      if (!password) {
        setLocalError("Please enter your password.");
        return;
      }
      setIsAnimating(true);
      setSuccessMsg(null);
      try {
        await login(email, password);
        setSuccessMsg("Welcome back to KuralMind AI!");
        setTimeout(() => {
          setIsAnimating(false);
          navigate({ to: "/" });
        }, 1200);
      } catch (err: any) {
        setIsAnimating(false);
        setLocalError(err?.message || "Sign in failed. Please check your credentials.");
      }
      return;
    }

    // --- FORGOT PASSWORD FLOW ---
    if (isForgot) {
      if (!otpStep) {
        await handleSendOtp();
        return;
      }
      const userCode = enteredOtp.join("");
      if (userCode.length < 6 || (generatedOtp && userCode !== generatedOtp)) {
        setLocalError("Invalid 6-digit OTP code. Please check your email inbox and try again.");
        return;
      }
      if (!newPassword || newPassword.length < 6) {
        setLocalError("Please enter a new password (at least 6 characters).");
        return;
      }
      if (newPassword !== confirmPassword) {
        setLocalError("New password and confirm password do not match.");
        return;
      }

      setIsAnimating(true);
      try {
        const API_BASE_URL = import.meta.env.VITE_API_URL || "https://kural-backend-56ij.onrender.com/api";
        const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, newPassword }),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error || "Failed to reset password");
        }

        // Send a confirmation email to the user that their password was changed
        sendEmailJSPasswordReset(email).catch(() => {});

        setSuccessMsg("Password reset successfully!");
        setTimeout(() => {
          setIsAnimating(false);
          setOtpStep(false);
          navigate({ to: "/signin" });
        }, 1200);
      } catch (err: any) {
        setIsAnimating(false);
        setLocalError(err?.message || "Failed to update password. Please try again.");
      }
      return;
    }

    // --- SIGN UP FLOW ---
    if (isSignup) {
      if (!otpStep) {
        await handleSendOtp();
        return;
      }
      const userCode = enteredOtp.join("");
      if (userCode.length < 6 || (generatedOtp && userCode !== generatedOtp)) {
        setLocalError("Invalid 6-digit OTP code. Please check your email inbox and try again.");
        return;
      }
      setIsAnimating(true);
      setSuccessMsg(null);
      try {
        await register(name || "User", email, password);
        sendEmailJSWelcome(email, name || "User").catch(() => {});
        setSuccessMsg("Email verified! Your account has been created successfully!");
        setTimeout(() => {
          setIsAnimating(false);
          navigate({ to: "/" });
        }, 1200);
      } catch (err: any) {
        setIsAnimating(false);
        setLocalError(err?.message || "Account creation failed. Please try again.");
      }
    }
  };

  return (
    <main className="grid min-h-screen lg:h-screen lg:max-h-screen w-screen bg-stone-950 text-amber-100 lg:grid-cols-2 overflow-hidden relative">
      {(isAnimating || isSubmitting) && (
        <AuthAnimationOverlay
          mode={mode}
          isSuccess={!!successMsg}
          successMessage={successMsg}
        />
      )}

      {/* LEFT HALF — Big Centered Thiruvalluvar Image & Ancient Quote (Grand & Perfectly Fitted) */}
      <section className="relative hidden lg:flex h-full flex-col items-center justify-center p-10 xl:p-14 text-center bg-gradient-to-b from-[#1c0f07] via-[#120803] to-[#0a0401] border-r border-gold/25 overflow-hidden">
        {/* Ambient Glows */}
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-gold/10 blur-[120px] pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-amber-600/10 blur-[120px] pointer-events-none" />

        <div className="relative z-10 flex flex-col items-center max-w-lg w-full my-auto space-y-6">
          {/* Logo link */}
          <Link to="/" className="block transition hover:scale-105 shrink-0">
            <BrandLogo size={56} showWordmark />
          </Link>

          {/* Big Centered Thiruvalluvar Image */}
          <div className="relative max-w-xs sm:max-w-sm w-full overflow-hidden rounded-2xl border-2 border-gold/40 shadow-[0_0_50px_rgba(212,175,55,0.35)] group transition hover:border-gold shrink-0">
            <img
              src={tiruvalluvarImg}
              alt="Thiruvalluvar Ancient Portrait"
              className="w-full h-auto object-cover object-[center_35%] max-h-[320px] xl:max-h-[350px] rounded-2xl group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Ancient Kural Quote */}
          <div className="space-y-3 max-w-md">
            <p className="font-display text-[11px] font-bold uppercase tracking-[0.3em] text-gold">
              ANCIENT WISDOM • திருவள்ளுவர்
            </p>
            <div className="font-tamil text-base sm:text-lg font-bold text-amber-100/95 leading-snug drop-shadow-sm space-y-1">
              <p>“அறத்தின் ஊங்கு ஆக்கமும் இல்லை;</p>
              <p>அதனை மறத்தலின் ஊங்கில்லை கேடு.”</p>
            </div>
            <blockquote className="font-serif-alt text-xs sm:text-sm italic leading-relaxed text-amber-200/80 border-t border-gold/30 pt-3">
              “Virtue brings supreme prosperity; there is no greater gain than virtue, nor a worse misfortune than neglecting it.”
            </blockquote>
            <p className="text-[11px] font-mono tracking-widest text-gold/70 pt-1">
              — Thirukkural № 31 (அறன்வலியுறுத்தல்)
            </p>
          </div>
        </div>

        <p className="relative z-10 text-xs text-amber-200/40 font-serif shrink-0 pt-2">
          KuralMind AI • A quiet place to reflect with Thirukkural
        </p>
      </section>

      {/* RIGHT HALF — Gathering User Info Form (Grand & Perfectly Fitted) */}
      <section className="flex min-h-screen lg:min-h-0 h-full flex-col justify-between p-4 sm:p-8 lg:p-12 bg-stone-950 relative overflow-y-auto">
        {/* Top Bar Navigation */}
        <div className="flex items-center justify-between shrink-0 mb-4 py-1">
          <Link to="/" className="inline-flex items-center gap-2 text-xs sm:text-sm font-display uppercase tracking-[0.2em] text-gold/80 hover:text-gold transition">
            <ArrowLeft className="h-4 w-4 text-gold" />
            Return Home
          </Link>
          <div className="lg:hidden">
            <Link to="/">
              <BrandLogo size={44} showWordmark />
            </Link>
          </div>
        </div>

        {/* Center Form Box */}
        <div className="w-full max-w-md mx-auto my-auto py-2">
          {/* Mobile & Tablet Thiruvalluvar Portrait Banner */}
          <div className="lg:hidden flex flex-col items-center text-center mb-6 space-y-2.5">
            <div className="relative w-24 sm:w-28 h-24 sm:h-28 overflow-hidden rounded-2xl border-2 border-gold/40 shadow-[0_0_30px_rgba(212,175,55,0.35)] shrink-0">
              <img
                src={tiruvalluvarImg}
                alt="Thiruvalluvar Ancient Portrait"
                className="w-full h-full object-cover object-[center_35%] rounded-2xl"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            </div>
            <div className="font-tamil text-xs sm:text-sm font-bold text-amber-100/90 leading-snug px-2 space-y-0.5">
              <p>“அறத்தின் ஊங்கு ஆக்கமும் இல்லை;</p>
              <p>அதனை மறத்தலின் ஊங்கில்லை கேடு.”</p>
            </div>
            <p className="text-[10px] font-mono tracking-widest text-gold/70">
              — Thirukkural № 31 (அறன்வலியுறுத்தல்)
            </p>
          </div>

          {/* Form Header */}
          <div className="mb-6 text-center lg:text-left">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-gold uppercase">
              {title}
            </h2>
            <p className="mt-2 font-serif text-xs sm:text-sm text-amber-200/70 leading-relaxed">
              {isForgot
                ? "Enter your email address to receive password reset instructions."
                : isSignup
                  ? "Create your account to store your wisdom search history and reflections."
                  : "Sign in to access your saved Thirukkural conversations across devices."}
            </p>
          </div>

          {/* Mode Switch Tabs */}
          {!isForgot && (
            <div className="mb-6 flex rounded-xl border border-gold/20 bg-stone-900/60 p-1">
              <Link
                to="/signin"
                className={`flex-1 text-center rounded-lg py-2 text-xs font-display font-semibold uppercase tracking-wider transition ${
                  mode === "signin"
                    ? "bg-gradient-to-r from-gold/30 to-amber-500/30 text-gold border border-gold/40 shadow-sm"
                    : "text-amber-200/60 hover:text-gold"
                }`}
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className={`flex-1 text-center rounded-lg py-2 text-xs font-display font-semibold uppercase tracking-wider transition ${
                  mode === "signup"
                    ? "bg-gradient-to-r from-gold/30 to-amber-500/30 text-gold border border-gold/40 shadow-sm"
                    : "text-amber-200/60 hover:text-gold"
                }`}
              >
                Create Account
              </Link>
            </div>
          )}

          {/* Error Alert */}
          {(authError || localError) && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-500/40 bg-red-950/40 p-3.5 text-xs text-red-200 animate-fade-in shadow-inner">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
              <span className="leading-relaxed">{authError || localError}</span>
            </div>
          )}

          {/* Notice Alert */}
          {(notice && !authError && !localError) && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-gold/30 bg-[#1a0f05]/80 p-3.5 text-xs text-amber-200 animate-fade-in shadow-inner">
              <Sparkles className="h-4 w-4 shrink-0 text-gold/70 mt-0.5" />
              <span className="leading-relaxed">{notice}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={submit} className="space-y-4">
            {otpStep ? (
              <div className="space-y-5 animate-fade-in">
                <div className="rounded-xl border border-gold/30 bg-stone-900/90 p-4 text-center space-y-3 shadow-lg">
                  <p className="text-xs font-serif text-amber-200/90">
                    We sent a 6-digit security code to:
                  </p>
                  <p className="text-sm font-mono font-bold text-gold">{email}</p>

                  <div className="flex justify-center items-center gap-2 py-2" onPaste={handleOtpPaste}>
                    {[0, 1, 2, 3, 4, 5].map((idx) => (
                      <input
                        key={idx}
                        id={`otp-digit-${idx}`}
                        type="text"
                        maxLength={1}
                        value={enteredOtp[idx]}
                        onChange={(e) => handleOtpDigitChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="w-10 h-12 text-center text-lg font-bold font-mono rounded-lg border border-gold/40 bg-stone-950 text-gold focus:border-gold focus:ring-2 focus:ring-gold/40 focus:outline-none transition-all shadow-inner"
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <button
                      type="button"
                      onClick={() => setOtpStep(false)}
                      className="text-amber-200/60 hover:text-gold underline cursor-pointer"
                    >
                      Change Email
                    </button>
                    <button
                      type="button"
                      disabled={resendTimer > 0 || isSendingOtp}
                      onClick={handleSendOtp}
                      className="text-gold font-semibold disabled:opacity-40 disabled:no-underline hover:underline cursor-pointer"
                    >
                      {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : "Resend OTP Code"}
                    </button>
                  </div>
                </div>

                {isForgot && (
                  <div className={`space-y-4 transition-all duration-300 ${isOtpVerified ? "opacity-100" : "opacity-40 pointer-events-none grayscale"}`}>
                    <div>
                      <label className="mb-1.5 block font-display text-[10px] uppercase tracking-wider text-amber-200/80">
                        New Password
                      </label>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3.5 h-4 w-4 text-gold/60" />
                        <input
                          type={showNewPassword ? "text" : "password"}
                          required
                          minLength={6}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="••••••••"
                          disabled={isSubmitting}
                          className="w-full rounded-xl border border-gold/30 bg-stone-900/80 py-3 pl-10 pr-10 text-xs text-amber-100 placeholder-amber-200/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:opacity-50"
                        />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="absolute right-3.5 text-gold/60 hover:text-gold cursor-pointer"
                        >
                          {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                    <div>
                      <label className="mb-1.5 block font-display text-[10px] uppercase tracking-wider text-amber-200/80">
                        Confirm Password
                      </label>
                      <div className="relative flex items-center">
                        <Lock className="absolute left-3.5 h-4 w-4 text-gold/60" />
                        <input
                          type={showNewPassword ? "text" : "password"}
                          required
                          minLength={6}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••"
                          disabled={isSubmitting}
                          className="w-full rounded-xl border border-gold/30 bg-stone-900/80 py-3 pl-10 pr-4 text-xs text-amber-100 placeholder-amber-200/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:opacity-50"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || !isOtpVerified}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-gold bg-gradient-to-r from-amber-500 to-gold py-3.5 text-xs font-display font-bold uppercase tracking-wider text-stone-950 shadow-[0_0_20px_rgba(212,175,55,0.4)] transition hover:brightness-110 hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-stone-950" />
                      <span>Verifying Code...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-stone-950" />
                      <span>{isForgot ? "Verify & Reset Password" : "Verify & Create Account"}</span>
                    </>
                  )}
                </button>
              </div>
            ) : (
              <>
                {isSignup && (
                  <div>
                    <label className="mb-1.5 block font-display text-[10px] uppercase tracking-wider text-amber-200/80">
                      Full Name
                    </label>
                    <div className="relative flex items-center">
                      <User className="absolute left-3.5 h-4 w-4 text-gold/60" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Thiruvalluvar"
                        disabled={isSubmitting}
                        className="w-full rounded-xl border border-gold/30 bg-stone-900/80 py-3 pl-10 pr-4 text-xs text-amber-100 placeholder-amber-200/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:opacity-50"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="mb-1.5 block font-display text-[10px] uppercase tracking-wider text-amber-200/80">
                    Email Address
                  </label>
                  <div className="relative flex items-center">
                    <Mail className="absolute left-3.5 h-4 w-4 text-gold/60" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your.email@kuralmind.ai"
                      disabled={isSubmitting}
                      className="w-full rounded-xl border border-gold/30 bg-stone-900/80 py-3 pl-10 pr-4 text-xs text-amber-100 placeholder-amber-200/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:opacity-50"
                    />
                  </div>
                </div>

                {!isForgot && (
                  <div>
                    <label className="mb-1.5 block font-display text-[10px] uppercase tracking-wider text-amber-200/80">
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-3.5 h-4 w-4 text-gold/60" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        disabled={isSubmitting}
                        className="w-full rounded-xl border border-gold/30 bg-stone-900/80 py-3 pl-10 pr-10 text-xs text-amber-100 placeholder-amber-200/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold disabled:opacity-50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 text-gold/60 hover:text-gold cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                )}

                {!isForgot && mode === "signin" && (
                  <div className="text-right">
                    <Link to="/forgot-password" className="text-xs font-serif text-gold/80 hover:text-gold underline underline-offset-4">
                      Forgot password?
                    </Link>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting || isSendingOtp}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-gold bg-gradient-to-r from-amber-500 to-gold py-3.5 text-xs font-display font-bold uppercase tracking-wider text-stone-950 shadow-[0_0_20px_rgba(212,175,55,0.4)] transition hover:brightness-110 hover:scale-[1.01] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {isSubmitting || isSendingOtp ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-stone-950" />
                      <span>{isForgot ? "Sending Code..." : isSignup ? "Sending OTP Code..." : "Signing in..."}</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-stone-950" />
                      <span>{isForgot ? "Send Reset OTP Code" : isSignup ? "Send Verification OTP Code" : "Sign In"}</span>
                    </>
                  )}
                </button>
              </>
            )}
          </form>

          {/* Toggle helper line */}
          <p className="mt-6 text-center font-serif text-xs text-amber-200/60">
            {isForgot ? (
              <>
                Remembered it?{" "}
                <Link to="/signin" className="text-gold font-semibold hover:underline">
                  Sign In
                </Link>
              </>
            ) : isSignup ? (
              <>
                Already have an account?{" "}
                <Link to="/signin" className="text-gold font-semibold hover:underline">
                  Sign In
                </Link>
              </>
            ) : (
              <>
                New to KuralMind AI?{" "}
                <Link to="/signup" className="text-gold font-semibold hover:underline">
                  Create an Account
                </Link>
              </>
            )}
          </p>
        </div>

        {/* Footer info */}
        <div className="shrink-0 text-center">
          <p className="text-[11px] text-amber-200/30 font-serif">
            Terms of Wisdom & Privacy Policy • KuralMind AI
          </p>
        </div>
      </section>
    </main>
  );
}
