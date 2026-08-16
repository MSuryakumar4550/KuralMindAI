import { cn } from "@/lib/utils";

/**
 * Stylized oil lamp (vilakku) with a flickering flame and warm halo.
 * Pure SVG/CSS — no assets needed.
 */
export function OilLamp({ className, size = 160 }: { className?: string; size?: number }) {
  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size * 1.2 }}>
      {/* Warm halo */}
      <div
        className="absolute inset-0 lamp-halo animate-lamp-glow pointer-events-none"
        style={{ transform: "scale(2.4)" }}
        aria-hidden
      />
      {/* Flame */}
      <div
        className="absolute animate-flame"
        style={{
          top: size * 0.05,
          width: size * 0.18,
          height: size * 0.32,
          background:
            "radial-gradient(ellipse at 50% 70%, oklch(0.95 0.16 80) 0%, oklch(0.82 0.18 55) 40%, oklch(0.6 0.16 40 / 0.6) 70%, transparent 100%)",
          borderRadius: "50% 50% 45% 45% / 70% 70% 30% 30%",
          filter: "blur(0.6px)",
          boxShadow: "0 0 24px oklch(0.8 0.18 60 / 0.8)",
        }}
        aria-hidden
      />
      {/* Wick */}
      <div
        className="absolute"
        style={{
          top: size * 0.36,
          width: 2,
          height: size * 0.06,
          background: "oklch(0.25 0.02 60)",
        }}
        aria-hidden
      />
      {/* Lamp body (clay bowl) */}
      <svg
        viewBox="0 0 120 70"
        width={size}
        height={size * 0.6}
        className="absolute bottom-0"
        aria-hidden
      >
        <defs>
          <linearGradient id="lampBody" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="oklch(0.55 0.1 55)" />
            <stop offset="50%" stopColor="oklch(0.4 0.08 45)" />
            <stop offset="100%" stopColor="oklch(0.22 0.04 45)" />
          </linearGradient>
          <linearGradient id="lampRim" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="oklch(0.78 0.14 80)" />
            <stop offset="100%" stopColor="oklch(0.5 0.1 60)" />
          </linearGradient>
        </defs>
        {/* Spout / nose */}
        <path d="M 50 14 L 60 4 L 70 14 Z" fill="url(#lampRim)" />
        {/* Bowl */}
        <path
          d="M 8 16 Q 60 0 112 16 L 100 50 Q 60 64 20 50 Z"
          fill="url(#lampBody)"
          stroke="oklch(0.7 0.12 70 / 0.5)"
          strokeWidth="0.6"
        />
        {/* Pedestal */}
        <rect x="48" y="50" width="24" height="6" fill="oklch(0.3 0.04 50)" />
        <ellipse cx="60" cy="60" rx="32" ry="5" fill="oklch(0.25 0.03 50)" />
      </svg>
    </div>
  );
}
