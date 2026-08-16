import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function scrollToWithBounce(
  targetIdOrRef: string | React.RefObject<HTMLElement | null>,
  duration = 750,
  offset = 35
) {
  let targetY = 0;
  
  if (typeof targetIdOrRef === 'string') {
    const id = targetIdOrRef.startsWith('#') ? targetIdOrRef.slice(1) : targetIdOrRef;
    const el = document.getElementById(id);
    if (!el) return;
    targetY = el.getBoundingClientRect().top + window.scrollY - offset;
  } else if (targetIdOrRef && 'current' in targetIdOrRef && targetIdOrRef.current) {
    targetY = targetIdOrRef.current.getBoundingClientRect().top + window.scrollY - offset;
  } else {
    return;
  }

  const startY = window.scrollY;
  const distance = targetY - startY;

  if (Math.abs(distance) < 5) return;
  
  let startTime: number | null = null;

  function animation(currentTime: number) {
    if (startTime === null) startTime = currentTime;
    const timeElapsed = currentTime - startTime;
    const progress = Math.min(timeElapsed / duration, 1);
    
    // Smooth easeOutCubic curve for responsive, fluid animation
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    
    window.scrollTo(0, startY + distance * easeProgress);

    if (timeElapsed < duration) {
      requestAnimationFrame(animation);
    } else {
      window.scrollTo(0, targetY);
    }
  }

  requestAnimationFrame(animation);
}
