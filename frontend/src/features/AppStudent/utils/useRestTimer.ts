import { useEffect, useState } from "react";

const MAX_REST_SECONDS = 600;

export const restLeft = (endsAt: number, now: number) => Math.max(0, Math.ceil((endsAt - now) / 1000));

export function useRestTimer(): { left: number; start: (seconds: number) => void; stop: () => void } {
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (endsAt === null) return;
    const timer = setInterval(() => {
      setNow(Date.now());
      if (Date.now() < endsAt) return;
      setEndsAt(null);
      navigator.vibrate?.(400);
    }, 250);

    return () => clearInterval(timer);
  }, [endsAt]);

  function start(seconds: number): void {
    const current = Date.now();
    setNow(current);
    setEndsAt(seconds > 0 ? current + Math.min(MAX_REST_SECONDS, seconds) * 1000 : null);
  }

  return { left: endsAt === null ? 0 : restLeft(endsAt, now), start, stop: () => setEndsAt(null) };
}
