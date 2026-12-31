"use client";

import { Hourglass } from "lucide-react";
import { useEffect, useEffectEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { IconCircle } from "@/features/tablet/components/IconCircle";

const LIMIT_SECONDS = 90;
const WARNING_SECONDS = 15;
const ACTIVITY = ["pointerdown", "keydown", "scroll"] as const;

export function IdleGuard({ isPaused, onExpire }: { isPaused: boolean; onExpire: () => void }) {
  const [warning, setWarning] = useState<number | null>(null);
  const expire = useEffectEvent(onExpire);

  useEffect(() => {
    if (isPaused) return;
    let lastActivity = Date.now();

    function handleActivity(): void {
      lastActivity = Date.now();
      setWarning(null);
    }

    const timer = setInterval(() => {
      const left = LIMIT_SECONDS - Math.floor((Date.now() - lastActivity) / 1000);
      if (left <= 0) expire();
      else setWarning(left <= WARNING_SECONDS ? left : null);
    }, 1000);

    ACTIVITY.forEach((event) => window.addEventListener(event, handleActivity, { capture: true, passive: true }));

    return () => {
      clearInterval(timer);
      ACTIVITY.forEach((event) => window.removeEventListener(event, handleActivity, { capture: true }));
    };
  }, [isPaused]);

  if (warning === null || isPaused) return null;

  return (
    <div role="alertdialog" aria-labelledby="idle-title" className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-6">
      <div className="flex w-full max-w-lg flex-col items-center gap-6 rounded-xl bg-card p-10 text-center">
        <IconCircle icon={Hourglass} size="xl" />
        <h2 id="idle-title" className="text-4xl font-extrabold">
          Ainda está aí?
        </h2>
        <p className="text-xl text-muted-foreground">Sua sessão fecha em {warning} s.</p>
        <Button size="lg" className="h-16 w-full text-xl" onClick={() => setWarning(null)}>
          Continuar
        </Button>
      </div>
    </div>
  );
}
