"use client";

import { useEffect, useRef, useState } from "react";

const STEP = 15;

export function useInfiniteSlice<T>(items: readonly T[]) {
  const [state, setState] = useState({ items, count: STEP });
  const sentinelRef = useRef<HTMLDivElement>(null);

  if (state.items !== items) setState({ items, count: STEP });

  const hasMore = state.count < items.length;

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setState((current) => ({ ...current, count: current.count + STEP }));
    });
    observer.observe(sentinel);

    return () => observer.disconnect();
  }, [hasMore, state.count]);

  return { visible: items.slice(0, state.count), sentinelRef };
}
