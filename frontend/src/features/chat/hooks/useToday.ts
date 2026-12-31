import { useSyncExternalStore } from "react";

import { brazilTodayIso } from "@/lib/dates";

const CHECK_MS = 60_000;

function subscribe(listener: () => void): () => void {
  const timer = setInterval(listener, CHECK_MS);

  return () => clearInterval(timer);
}

export function useToday(initial: string): string {
  return useSyncExternalStore(
    subscribe,
    () => brazilTodayIso(new Date()),
    () => initial,
  );
}
