import { useBackendStatus, type BackendStatus } from "@/hooks/use-backend-status";
import { Wifi, WifiOff, Loader2 } from "lucide-react";

interface ConnectivityBadgeProps {
  /** Optional extra className for positioning override */
  className?: string;
}

function statusConfig(status: BackendStatus) {
  switch (status) {
    case "online":
      return {
        dot: "bg-[#d4af37] shadow-[0_0_6px_rgba(212,175,55,0.9)]",
        ring: "border-gold/40 bg-[#1a1200]/70",
        text: "text-[#e8c84a]",
        label: "Connected",
        Icon: Wifi,
        iconClass: "text-[#d4af37]",
        pulse: true,
      };
    case "offline":
      return {
        dot: "bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]",
        ring: "border-red-800/50 bg-red-950/70",
        text: "text-red-400",
        label: "Offline",
        Icon: WifiOff,
        iconClass: "text-red-400",
        pulse: false,
      };
    default: // "checking"
      return {
        dot: "bg-amber-400 shadow-[0_0_6px_rgba(251,191,36,0.8)]",
        ring: "border-amber-700/40 bg-amber-950/60",
        text: "text-amber-300",
        label: "Checking…",
        Icon: Loader2,
        iconClass: "text-amber-400 animate-spin",
        pulse: false,
      };
  }
}

/**
 * A compact connectivity badge that shows the live backend status.
 * Each instance runs its own poll — homepage and wisdom page are independent.
 */
export function ConnectivityBadge({ className = "" }: ConnectivityBadgeProps) {
  const status = useBackendStatus();
  const cfg = statusConfig(status);
  const { Icon } = cfg;

  return (
    <div
      className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-full border px-1.5 sm:px-2.5 py-1 backdrop-blur-sm transition-all duration-500 shrink-0 ${cfg.ring} ${className}`}
      title={`Backend: ${cfg.label}`}
      aria-label={`Backend connectivity: ${cfg.label}`}
    >
      {/* Pulsing dot */}
      <span className="relative flex h-2 w-2 shrink-0">
        {cfg.pulse && (
          <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${cfg.dot}`} />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${cfg.dot}`} />
      </span>

      {/* Icon */}
      <Icon className={`h-3 w-3 shrink-0 ${cfg.iconClass}`} />

      {/* Label */}
      <span className={`font-display text-[9px] font-semibold uppercase tracking-[0.18em] ${cfg.text} hidden lg:inline`}>
        {cfg.label}
      </span>
    </div>
  );
}
