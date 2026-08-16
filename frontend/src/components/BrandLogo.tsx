import logo from "@/logo.png";

type Props = {
  size?: number;
  showWordmark?: boolean;
  className?: string;
};

export function BrandLogo({ size = 40, showWordmark = false, className = "" }: Props) {
  return (
    <div className={`inline-flex items-center gap-2 sm:gap-3 ${className}`}>
      <img
        src={logo}
        alt="KuralMind AI"
        width={size}
        height={size}
        className="rounded-sm object-contain shrink-0"
        style={{ height: size, width: size, filter: "drop-shadow(0 0 14px oklch(0.78 0.16 65 / 0.28))" }}
      />
      {showWordmark && (
        <span className="font-display text-xs sm:text-sm tracking-[0.16em] sm:tracking-[0.22em] text-gold whitespace-nowrap">
          KURALMIND <span className="text-muted-foreground">AI</span>
        </span>
      )}
    </div>
  );
}