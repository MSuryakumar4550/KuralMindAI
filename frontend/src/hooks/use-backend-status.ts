import { useState, useEffect, useCallback, useRef } from "react";

export type BackendStatus = "checking" | "online" | "offline";

const API_BASE_URL = import.meta.env.VITE_API_URL || "https://kural-backend-56ij.onrender.com/api";
const HEALTH_URL = `${API_BASE_URL}/health`;
const POLL_INTERVAL_MS = 15_000; // 15 seconds when online
const RETRY_INTERVAL_MS = 5_000; // 5 seconds when offline — fast recovery
const TIMEOUT_MS = 4_000;       // 4 seconds per ping

async function pingBackend(): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(HEALTH_URL, {
      method: "GET",
      signal: controller.signal,
      cache: "no-store",
    });
    clearTimeout(timer);
    return res.ok;
  } catch {
    clearTimeout(timer);
    return false;
  }
}

/**
 * Periodically polls the KuralMind backend health endpoint and returns
 * the current connectivity status. Each component that calls this hook
 * gets its own independent poll — allowing the homepage and wisdom page
 * to display their own connectivity badge without sharing state.
 *
 * Poll interval: 5s when offline (fast recovery), 15s when online (low overhead).
 */
export function useBackendStatus(): BackendStatus {
  const [status, setStatus] = useState<BackendStatus>("checking");
  const isMountedRef = useRef(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const scheduleNext = useCallback((currentStatus: BackendStatus) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    // Use faster retry when offline so badge recovers quickly after backend restart
    const delay = currentStatus === "offline" ? RETRY_INTERVAL_MS : POLL_INTERVAL_MS;
    intervalRef.current = setInterval(async () => {
      if (!isMountedRef.current) return;
      const alive = await pingBackend();
      if (!isMountedRef.current) return;
      const next: BackendStatus = alive ? "online" : "offline";
      setStatus(next);
      scheduleNext(next); // re-schedule with the correct interval for the new state
    }, delay);
  }, []);

  useEffect(() => {
    isMountedRef.current = true;

    // Immediate first check on mount
    (async () => {
      const alive = await pingBackend();
      if (!isMountedRef.current) return;
      const initial: BackendStatus = alive ? "online" : "offline";
      setStatus(initial);
      scheduleNext(initial);
    })();

    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [scheduleNext]);

  return status;
}
