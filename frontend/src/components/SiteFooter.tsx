import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Linkedin } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

/** Replace with your real LinkedIn profile URL */
export const DEVELOPER_LINKEDIN_URL = "https://www.linkedin.com/in/suryakumarm/";

type SiteFooterProps = {
  id?: string;
  className?: string;
};

export function SiteFooter({ id = "history", className = "" }: SiteFooterProps) {
  return (
    <footer
      id={id}
      className={`relative z-10 border-t border-gold/20 bg-stone-950/90 backdrop-blur-md ${className}`}
    >
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14">
        {/* Main Footer Grid */}
        <div className="flex flex-col gap-8 lg:flex-row lg:justify-between lg:gap-16">
          {/* Brand column */}
          <div className="max-w-md space-y-3">
            <Link to="/" className="inline-flex transition hover:opacity-90">
              <BrandLogo size={36} showWordmark />
            </Link>
            <p className="font-display text-xs sm:text-sm tracking-[0.15em] text-gold uppercase font-semibold">
              Ask. Receive a Kural. Live it today.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed text-muted-foreground/90">
              Classical Tamil wisdom, thoughtfully paired with AI — so your question
              can meet a verse that still speaks to the moment you are in.
            </p>
          </div>

          {/* Link columns — 2 equal grid columns on mobile, flex on desktop */}
          <div className="grid grid-cols-2 gap-8 sm:flex sm:gap-16 pt-2 lg:pt-0">
            <div>
              <h3 className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-gold">
                Explore
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-xs sm:text-sm text-muted-foreground">
                <li>
                  <Link to="/" className="transition hover:text-gold">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="transition hover:text-gold">
                    About
                  </Link>
                </li>
                <li>
                  <Link
                    to="/wisdom"
                    search={{ q: "", lang: "English" }}
                    className="transition hover:text-gold"
                  >
                    Seek a Kural
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-display text-xs sm:text-sm font-bold uppercase tracking-wider text-gold">
                Legal
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-xs sm:text-sm text-muted-foreground">
                <li>
                  <Link to="/privacy" className="transition hover:text-gold">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="transition hover:text-gold">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="transition hover:text-gold">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col gap-4 border-t border-gold/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 text-xs text-muted-foreground">
            <p>© {new Date().getFullYear()} KuralMind AI. All rights reserved.</p>
            <span className="hidden sm:inline text-gold/40" aria-hidden>
              ·
            </span>
            <div className="flex items-center gap-3">
              <Link to="/privacy" className="transition hover:text-gold">
                Privacy Policy
              </Link>
              <span className="text-gold/40" aria-hidden>
                ·
              </span>
              <Link to="/terms" className="transition hover:text-gold">
                Terms of Service
              </Link>
            </div>
          </div>

          <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t border-gold/10 sm:border-0">
            <p className="text-xs text-amber-200/70 italic">
              Made with care for Tamil wisdom seekers.
            </p>
            <a
              href={DEVELOPER_LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full xs:w-auto rounded-full border border-gold/30 bg-stone-900/90 px-3.5 py-1.5 text-xs font-semibold text-gold shadow-sm transition hover:border-gold hover:bg-gold/20 hover:text-amber-100 cursor-pointer"
            >
              <Linkedin className="h-3.5 w-3.5 shrink-0 text-gold" aria-hidden />
              <span>Developer LinkedIn</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-80" aria-hidden />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
