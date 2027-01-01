"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";

export function LoadMore({ hasFailed, onReach }: { hasFailed: boolean; onReach: () => void }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || hasFailed) return;
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onReach(), { rootMargin: "200px" });
    observer.observe(element);

    return () => observer.disconnect();
  }, [hasFailed, onReach]);

  return (
    <div ref={ref} className="flex justify-center py-3">
      {hasFailed ? (
        <Button type="button" variant="outline" onClick={onReach}>
          Tentar carregar mais
        </Button>
      ) : (
        <Loader2 className="size-5 animate-spin text-muted-foreground" aria-label="Carregando" />
      )}
    </div>
  );
}
