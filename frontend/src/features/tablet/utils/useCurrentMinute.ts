import { useSyncExternalStore } from "react";

const MINUTE = 60_000;

function subscribe(onChange: () => void): () => void {
  const timer = setInterval(onChange, 1000);

  return () => clearInterval(timer);
}

export function useCurrentMinute(): Date | null {
  const minute = useSyncExternalStore(subscribe, () => Math.floor(Date.now() / MINUTE), () => null);

  return minute === null ? null : new Date(minute * MINUTE);
}
