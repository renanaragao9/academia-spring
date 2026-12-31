import { useCallback, useSyncExternalStore } from "react";

type Area = "localStorage" | "sessionStorage";

const listeners = new Set<() => void>();
const memory = new Map<string, string>();

export function readStoredText(area: Area, key: string): string {
  try {
    return window[area].getItem(key) ?? "";
  } catch {
    return memory.get(key) ?? "";
  }
}

export function writeStoredText(area: Area, key: string, value: string): void {
  try {
    if (value) window[area].setItem(key, value);
    else window[area].removeItem(key);
  } catch {
    memory.set(key, value);
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

export function useStoredText(area: Area, key: string): [string, (value: string) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => readStoredText(area, key),
    () => "",
  );
  const setValue = useCallback((next: string) => writeStoredText(area, key, next), [area, key]);

  return [value, setValue];
}

export const draftKey = (scope: string) => `chat:draft:${scope}`;

export const mutedKey = (id: number) => `chat:muted:${id}`;
