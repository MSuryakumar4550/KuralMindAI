import { useEffect, useState, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";

// Global helper to trigger the fast loading animation from anywhere (e.g. form submits, button clicks)
export function triggerFastLoader(minDurationMs = 500) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("kural:page-loading-start", { detail: { minDurationMs } }));
  }
}

export function PageLoader() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  // Monitor TanStack Router pending state
  const isPending = useRouterState({
    select: (state) => state.status === "pending" || state.isLoading,
  });

  const startLoading = (minDuration = 500) => {
    setVisible(true);
    setLoading(true);
    setProgress(15);

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);

    // Fast initial surge: 15% -> 75% in ~120ms for instant perceived speed feel
    const startTime = performance.now();
    const animate = (now: number) => {
      const elapsed = now - startTime;
      if (elapsed < 150) {
        const ratio = elapsed / 150;
        // Ease out quadratic for snappy burst
        const currentProgress = 15 + 60 * (1 - (1 - ratio) * (1 - ratio));
        setProgress(currentProgress);
        animationFrameRef.current = requestAnimationFrame(animate);
      } else if (elapsed < minDuration) {
        // Slow creep up to 92% while waiting
        const ratio = (elapsed - 150) / (minDuration - 150);
        setProgress(75 + 17 * ratio);
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        setProgress(92);
      }
    };
    animationFrameRef.current = requestAnimationFrame(animate);
  };

  const stopLoading = () => {
    if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    setProgress(100);

    timeoutRef.current = setTimeout(() => {
      setLoading(false);
      timeoutRef.current = setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 180);
    }, 120);
  };

  // Listen to router pending state
  useEffect(() => {
    if (isPending) {
      startLoading(400);
    } else {
      stopLoading();
    }
  }, [isPending]);

  // Global event listeners & automatic click listener on internal links
  useEffect(() => {
    const handleStart = (e: Event) => {
      const customEvent = e as CustomEvent;
      const minDuration = customEvent.detail?.minDurationMs || 500;
      startLoading(minDuration);
    };

    const handleStop = () => {
      stopLoading();
    };

    // Intercept clicks on internal links for instant 0ms reaction
    const handleLinkClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest("a");
      if (!target) return;
      const href = target.getAttribute("href");
      if (href && (href.startsWith("/") || href.startsWith(window.location.origin))) {
        // Exclude external or anchor links on same page
        if (!href.startsWith("#") && !target.hasAttribute("download") && target.target !== "_blank") {
          startLoading(450);
        }
      }
    };

    window.addEventListener("kural:page-loading-start", handleStart);
    window.addEventListener("kural:page-loading-stop", handleStop);
    document.addEventListener("click", handleLinkClick, { capture: true });

    return () => {
      window.removeEventListener("kural:page-loading-start", handleStart);
      window.removeEventListener("kural:page-loading-stop", handleStop);
      document.removeEventListener("click", handleLinkClick, { capture: true });
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] h-[3px] w-full overflow-hidden"
    >
      <div
        className="h-full bg-gradient-to-r from-amber-600 via-gold to-yellow-200 shadow-[0_0_12px_rgba(245,158,11,0.9),0_0_4px_rgba(255,215,0,1)] transition-all duration-150 ease-out"
        style={{
          width: `${progress}%`,
          opacity: loading ? 1 : 0,
          transitionProperty: progress === 100 ? "width, opacity" : "width",
          transitionDuration: progress === 100 ? "100ms, 180ms" : "120ms",
        }}
      >
        {/* Fast shimmer edge effect */}
        <div className="absolute right-0 top-0 h-full w-24 translate-x-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent blur-[1px] animate-pulse" />
      </div>
    </div>
  );
}
