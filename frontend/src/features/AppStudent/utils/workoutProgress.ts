import { useMemo, useSyncExternalStore } from "react";

import type { DoneSeries } from "@/features/tablet/types/tabletTypes";

const listeners = new Set<() => void>();

export function readProgress(raw: string | null, today: string): DoneSeries {
  if (!raw) return {};

  try {
    const saved = JSON.parse(raw) as { date?: string; done?: DoneSeries } | null;

    return saved?.date === today && saved.done ? saved.done : {};
  } catch {
    return {};
  }
}

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);

  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function load(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function useWorkoutProgress(owner: string, today: string): [DoneSeries, (exerciseId: number, count: number) => void] {
  const key = `aluno-treino:${owner}`;
  const raw = useSyncExternalStore(subscribe, () => load(key), () => null);
  const done = useMemo(() => readProgress(raw, today), [raw, today]);

  function setDone(exerciseId: number, count: number): void {
    try {
      localStorage.setItem(key, JSON.stringify({ date: today, done: { ...done, [exerciseId]: count } }));
    } catch {
      return;
    }
    listeners.forEach((listener) => listener());
  }

  return [done, setDone];
}
