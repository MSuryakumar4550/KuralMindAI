"use client";

import { useEffect, useMemo, useState } from "react";

/** Floating dust motes drifting upward in the lamp light. Decorative and interactive. */
export function DustParticles({ count = 45 }: { count?: number }) {
  const [mounted, setMounted] = useState(false);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [poppedIds, setPoppedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    setMounted(true);
  }, []);

  const particles = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 1.5 + Math.random() * 3,
        delay: Math.random() * 12,
        duration: 18 + Math.random() * 18,
        drift: (Math.random() - 0.5) * 80,
        opacity: 0.25 + Math.random() * 0.5,
      })),
    [count],
  );

  const handleParticleHover = (id: number, e: React.MouseEvent) => {
    if (poppedIds.has(id)) return;
    
    // Hide the original particle
    setPoppedIds((prev) => new Set(prev).add(id));

    // Create a burst of light at the hover location
    const burstId = Date.now() + Math.random();
    setBursts((prev) => [...prev, { id: burstId, x: e.clientX, y: e.clientY }]);
    setTimeout(() => {
      setBursts((prev) => prev.filter((b) => b.id !== burstId));
    }, 800);
  };

  // Don't render anything during SSR — particles use Math.random() which
  // would cause a hydration mismatch between server and client HTML.
  if (!mounted) return null;

  return (
    <div className="absolute inset-0 overflow-hidden z-10 pointer-events-none" aria-hidden>
      {particles.map((p) => (
        <div
          key={p.id}
          className="absolute bottom-0 z-0 pointer-events-none flex items-center justify-center"
          style={{
            left: `${p.left}%`,
            width: 30, // Large hit area
            height: 30,
            animation: `dust-drift ${p.duration}s linear ${p.delay}s infinite`,
            ["--drift" as never]: `${p.drift}px`,
          }}
        >
          {/* Visual particle wrapper */}
          <div 
            className="pointer-events-none flex items-center justify-center w-full h-full group"
            onPointerEnter={(e) => handleParticleHover(p.id, e)}
          >
            {/* Inner visual particle */}
            <span
              className="block rounded-full transition-all duration-300 group-hover:scale-[4] bg-[var(--p-color)] group-hover:bg-[#f7a034] shadow-[0_0_6px_var(--p-shadow)] group-hover:shadow-[0_0_12px_#f7a034]"
              style={{
                width: p.size,
                height: p.size,
                opacity: p.opacity,
                ["--p-color" as never]: "oklch(0.85 0.16 80)",
                ["--p-shadow" as never]: "oklch(0.85 0.16 80 / 0.9)",
              }}
            />
          </div>
        </div>
      ))}

      {/* Render active bursts */}
      {bursts.map((burst) => (
        <div
          key={burst.id}
          className="pointer-events-none absolute"
          style={{ left: burst.x, top: burst.y }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span
              key={i}
              className="absolute block rounded-full bg-[#f7a034] shadow-[0_0_8px_#f7a034] animate-burst-out"
              style={{
                width: 3,
                height: 3,
                ["--angle" as never]: `${i * 45}deg`,
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
