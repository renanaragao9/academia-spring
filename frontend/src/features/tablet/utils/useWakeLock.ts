import { useEffect } from "react";

export function useWakeLock(): void {
  useEffect(() => {
    let lock: WakeLockSentinel | null = null;
    let isMounted = true;

    async function keepAwake(): Promise<void> {
      if (document.visibilityState !== "visible" || !("wakeLock" in navigator)) return;
      const next = await navigator.wakeLock.request("screen").catch(() => null);
      if (isMounted) lock = next;
      else void next?.release();
    }

    void keepAwake();
    document.addEventListener("visibilitychange", keepAwake);

    return () => {
      isMounted = false;
      document.removeEventListener("visibilitychange", keepAwake);
      void lock?.release();
    };
  }, []);
}
