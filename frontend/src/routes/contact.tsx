import { createFileRoute, Link } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { ArrowRight, Mail, CheckCircle2, AlertCircle, Loader2, X } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { DustParticles } from "@/components/DustParticles";
import { SiteFooter } from "@/components/SiteFooter";
import { sendEmailJSContact } from "@/lib/emailjs";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — KuralMind AI" },
      {
        name: "description",
        content: "Send feedback or questions to KuralMind AI through the contact form.",
      },
      { property: "og:title", content: "Contact — KuralMind AI" },
      {
        property: "og:description",
        content: "Reach out about KuralMind AI with a message that arrives by email.",
      },
    ],
  }),
  component: ContactPage,
});

const FIELD_CLASSES =
  "w-full rounded-2xl border border-gold/20 bg-black/30 px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-gold focus:ring-2 focus:ring-gold/20";

function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus("sending");
    setError(null);

    try {
      await sendEmailJSContact({
        app_name: "KuralMind AI",
        subject: subject || "New Contact Form Submission",
        from_name: name,
        from_email: email,
        reply_to: email,
        message,
        date: new Date().toLocaleString(),
      });
      setStatus("success");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch (sendError: any) {
      console.error("EmailJS send error:", sendError);
      setStatus("error");
      const errText =
        typeof sendError === "string"
          ? sendError
          : sendError?.text || sendError?.message || "Failed to send email. Please check your EmailJS Template ID.";
      setError(errText);
    }
  };

  return (
    <main className="brass-frame relative min-h-screen overflow-x-hidden w-full flex flex-col items-center">
      <DustParticles />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[380px] w-[640px] -translate-x-1/2 rounded-full bg-gold/7 blur-[110px]" />

      {/* Floating Mobile & Desktop Toast Popup */}
      {(status === "success" || status === "error") && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md animate-slide-down">
          <div
            className={
              "flex items-center justify-between gap-3 rounded-2xl p-4 shadow-2xl backdrop-blur-xl border " +
              (status === "success"
                ? "border-gold/50 bg-stone-950/90 text-amber-100 shadow-[0_0_25px_rgba(212,175,55,0.35)]"
                : "border-red-500/50 bg-stone-950/90 text-red-100 shadow-[0_0_25px_rgba(239,68,68,0.35)]")
            }
          >
            <div className="flex items-center gap-3">
              {status === "success" ? (
                <CheckCircle2 className="h-6 w-6 text-gold shrink-0 animate-bounce" />
              ) : (
                <AlertCircle className="h-6 w-6 text-red-400 shrink-0" />
              )}
              <p className="text-xs sm:text-sm font-medium">
                {status === "success"
                  ? "Your message was sent successfully! Thank you."
                  : error || "Failed to send message. Please try again."}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="text-amber-200/60 hover:text-gold text-xs p-1.5 cursor-pointer rounded-lg hover:bg-white/5 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <header className="relative z-10 mx-auto mt-4 sm:mt-6 flex w-[calc(100%-2rem)] max-w-5xl items-center justify-between rounded-2xl border border-gold/15 bg-black/25 px-4 py-3 sm:px-8 sm:py-3.5 backdrop-blur-md">
        <Link to="/" className="transition hover:opacity-90 shrink-0">
          <BrandLogo size={36} showWordmark />
        </Link>
        <nav className="hidden gap-8 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground sm:flex">
          <Link to="/" className="transition-colors hover:text-gold">
            Home
          </Link>
          <Link to="/about" className="transition-colors hover:text-gold">
            About
          </Link>
          <Link to="/wisdom" className="transition-colors hover:text-gold">
            Wisdom
          </Link>
        </nav>
      </header>

      <section className="relative z-10 mx-auto w-[calc(100%-2rem)] max-w-5xl py-6 sm:py-12">
        <div className="grid gap-6 sm:gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch w-full">
          <div className="rounded-2xl sm:rounded-3xl border border-gold/15 bg-black/25 p-5 sm:p-8 shadow-scroll backdrop-blur-xl flex flex-col justify-center overflow-hidden w-full">
            <div className="space-y-6 sm:space-y-8 w-full">
              <div className="space-y-3 sm:space-y-6 text-left">
                <p className="font-display text-[11px] tracking-[0.28em] text-gold/85">CONTACT</p>
                <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-semibold leading-tight text-foreground break-words">
                  Reach out for feedback or questions.
                </h1>
                <p className="text-xs sm:text-base leading-relaxed text-muted-foreground">
                  Share your message with KuralMind AI. We’ll receive it securely and respond as soon as possible.
                </p>
              </div>

              <div className="rounded-xl sm:rounded-2xl border border-gold/10 bg-black/20 p-4 sm:p-6 w-full">
                <div className="flex flex-col sm:flex-row items-start text-left gap-3 sm:gap-4">
                  <span className="inline-flex h-10 sm:h-12 w-10 sm:w-12 items-center justify-center rounded-xl sm:rounded-2xl bg-gold/10 text-gold shrink-0">
                    <Mail className="h-5 sm:h-6 w-5 sm:w-6" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground text-xs sm:text-base">Need help or feedback?</p>
                    <p className="mt-1 sm:mt-2 text-xs sm:text-sm leading-relaxed text-muted-foreground">
                      Use this form to tell us about feature ideas, bugs, or your experience with the app.
                    </p>
                  </div>
                </div>

                <div className="mt-4 sm:mt-6 grid gap-3 sm:gap-4 sm:grid-cols-2">
                  <div className="rounded-xl sm:rounded-2xl bg-[#121212] p-4 text-left">
                    <p className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-gold/80">Response time</p>
                    <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-muted-foreground">We strive to reply within 1–2 business days.</p>
                  </div>
                  <div className="rounded-xl sm:rounded-2xl bg-[#121212] p-4 text-left">
                    <p className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-gold/80">What to include</p>
                    <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-muted-foreground">
                      Describe your question clearly and include your email so we can follow up.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl sm:rounded-3xl border border-gold/15 bg-black/30 p-4 sm:p-6 md:p-8 shadow-scroll backdrop-blur-xl lg:flex lg:flex-col lg:h-full overflow-hidden w-full">
            <form onSubmit={handleSubmit} className="flex h-full flex-col justify-between gap-5">
              <div className="grid gap-4 sm:gap-5 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.24em] text-gold/80">Full name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Thiruvalluvar"
                    className={FIELD_CLASSES}
                    required
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-xs uppercase tracking-[0.24em] text-gold/80">Email address</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. you@example.com"
                    className={FIELD_CLASSES}
                    required
                  />
                </label>
              </div>

              <label className="space-y-2">
                <span className="text-xs uppercase tracking-[0.24em] text-gold/80">Subject</span>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Short summary of your request"
                  className={FIELD_CLASSES}
                  required
                />
              </label>

              <label className="space-y-2">
                <span className="text-xs uppercase tracking-[0.24em] text-gold/80">Message</span>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  placeholder="How can KuralMind AI help you today?"
                  className={FIELD_CLASSES + " min-h-[160px] resize-none"}
                  required
                />
              </label>

              <div className="space-y-4">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="btn-gold inline-flex w-full items-center justify-center gap-2 rounded-xl sm:rounded-2xl px-6 py-3.5 font-display text-xs font-semibold uppercase tracking-[0.18em] cursor-pointer transition hover:scale-[1.01] active:scale-[0.99]"
                >
                  {status === "sending" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-stone-950" />
                      <span>Sending Message…</span>
                    </>
                  ) : (
                    <>
                      <span>Send Message</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </button>


                <div className="rounded-xl sm:rounded-2xl border border-gold/10 bg-black/20 p-4 sm:p-5 text-sm text-muted-foreground">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <span className="inline-flex h-10 sm:h-12 w-10 sm:w-12 flex-none items-center justify-center rounded-xl sm:rounded-2xl bg-gold/10 text-gold">
                      <Mail className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground text-xs sm:text-sm">Best way to get a reply</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Make your message clear, include the main detail, and avoid personal data.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl sm:rounded-2xl bg-[#121212] p-3.5 text-center sm:text-left">
                      <p className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-gold/80">Clarity</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Keep your request focused and easy to read.
                      </p>
                    </div>
                    <div className="rounded-xl sm:rounded-2xl bg-[#121212] p-3.5 text-center sm:text-left">
                      <p className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-gold/80">Context</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Share relevant details without oversharing.
                      </p>
                    </div>
                    <div className="rounded-xl sm:rounded-2xl bg-[#121212] p-3.5 text-center sm:text-left">
                      <p className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-gold/80">Follow-up</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Include your email for a prompt response.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
