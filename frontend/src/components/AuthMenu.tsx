import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { History, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { HistoryPromptModal } from "@/components/HistoryPromptModal";
import { AuthAnimationOverlay } from "@/components/AuthAnimationOverlay";
import { triggerFastLoader } from "@/components/PageLoader";

export function AuthMenu() {
  const { user, isAuthenticated, logout } = useAuth();
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutSuccess, setSignOutSuccess] = useState(false);

  const handleHistoryClick = () => {
    if (isAuthenticated) {
      setIsHistoryOpen(true);
    } else {
      setIsPromptOpen(true);
    }
  };

  const handleSignOut = () => {
    setIsSigningOut(true);
    setSignOutSuccess(false);
    triggerFastLoader(800);

    setTimeout(() => {
      setSignOutSuccess(true);
    }, 1200);

    setTimeout(() => {
      logout();
      setIsSigningOut(false);
      setSignOutSuccess(false);
    }, 2400);
  };

  return (
    <>
      {isSigningOut && (
        <AuthAnimationOverlay
          mode="signout"
          isSuccess={signOutSuccess}
          successMessage="Your wisdom session has been safely closed."
        />
      )}

      <div className="flex items-center gap-1 sm:gap-3 shrink-0">
        {/* History Button (always visible for everyone) */}
        <button
          onClick={handleHistoryClick}
          className="inline-flex items-center gap-1 sm:gap-1.5 rounded-full border border-gold/30 bg-stone-900/80 p-1.5 sm:px-3 sm:py-1.5 text-xs font-display font-medium text-gold hover:border-gold hover:bg-gold/20 transition-all cursor-pointer shadow-sm shrink-0"
          title="View your saved wisdom history"
        >
          <History className="h-3.5 w-3.5 text-gold shrink-0" />
          <span className="hidden sm:inline">History</span>
        </button>

        {isAuthenticated && user ? (
          <>
            <div className="flex items-center gap-1.5 rounded-full border border-gold/20 bg-stone-950/80 px-2.5 sm:px-3 py-1 text-xs text-amber-100 shrink-0">
              <UserIcon className="h-3.5 w-3.5 text-gold shrink-0" />
              <span className="max-w-[70px] sm:max-w-[120px] truncate font-medium">{user.name}</span>
            </div>

            <button
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="p-1.5 rounded-full border border-gold/20 text-amber-200/60 hover:text-gold hover:border-gold/40 transition cursor-pointer disabled:opacity-50 shrink-0"
              title="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Link
              to="/signin"
              className="text-[10px] sm:text-xs font-display font-semibold uppercase tracking-[0.1em] sm:tracking-[0.15em] text-amber-200/80 hover:text-gold transition-colors px-1.5 sm:px-2 py-1 cursor-pointer whitespace-nowrap"
            >
              Sign In
            </Link>
            <span className="text-gold/40 text-[10px] hidden xs:inline">•</span>
            <Link
              to="/signup"
              className="rounded-full border border-gold/40 bg-gold/15 px-2.5 sm:px-3.5 py-1 text-[10px] sm:text-xs font-display font-semibold uppercase tracking-[0.1em] sm:tracking-[0.15em] text-gold hover:bg-gold hover:text-stone-950 transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>

      {/* History Drawer for logged-in users */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />

      {/* Customized Prompt Modal for logged-out users */}
      <HistoryPromptModal
        isOpen={isPromptOpen}
        onClose={() => setIsPromptOpen(false)}
      />
    </>
  );
}
