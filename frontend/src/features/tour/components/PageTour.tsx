"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import { Hint } from "@/components/ui/tooltip";
import { CARD_HEIGHT, CARD_WIDTH, cardPosition, type TourStep } from "@/features/tour/utils/tourSteps";

const PADDING = 6;

export function findTarget(target: string): HTMLElement | null {
  const elements = document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`);

  return Array.from(elements).find((element) => element.offsetWidth > 0 && element.offsetHeight > 0) ?? null;
}

interface PageTourProps {
  steps: TourStep[];
  onFinish: () => void;
}

interface Layout {
  box: DOMRect | null;
  viewport: { width: number; height: number };
  cardHeight: number;
}

function Tour({ steps, onFinish }: PageTourProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [{ box, viewport, cardHeight }, setLayout] = useState<Layout>(() => ({ box: null, viewport: { width: window.innerWidth, height: window.innerHeight }, cardHeight: CARD_HEIGHT }));
  const step = steps[index];
  const isLast = index + 1 >= steps.length;

  useLayoutEffect(() => {
    const measure = () =>
      setLayout({
        box: findTarget(step.target)?.getBoundingClientRect() ?? null,
        viewport: { width: window.innerWidth, height: window.innerHeight },
        cardHeight: cardRef.current?.offsetHeight ?? CARD_HEIGHT,
      });

    findTarget(step.target)?.scrollIntoView({ block: "start", behavior: "instant" });
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);

    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [step]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onFinish();
      if (event.key === "ArrowRight") setIndex((current) => Math.min(steps.length - 1, current + 1));
      if (event.key === "ArrowLeft") setIndex((current) => Math.max(0, current - 1));
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onFinish, steps.length]);

  return (
    <div role="dialog" aria-modal="true" aria-label="Tour da tela" className="fixed inset-0 z-60">
      <button type="button" tabIndex={-1} aria-label="Fechar tour" className="fixed inset-0 cursor-default" onClick={onFinish} />
      {box ? (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed rounded-sm shadow-[0_0_0_9999px_rgba(0,0,0,0.6)] ring-2 ring-brand transition-all duration-200"
          style={{ top: box.top - PADDING, left: box.left - PADDING, width: box.width + PADDING * 2, height: box.height + PADDING * 2 }}
        />
      ) : (
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-black/60" />
      )}

      <div
        ref={cardRef}
        className="fixed flex flex-col gap-1 rounded-sm border bg-popover p-4 text-popover-foreground shadow-xl"
        style={{ ...cardPosition(box, viewport, cardHeight), width: Math.min(CARD_WIDTH, viewport.width - 32) }}
      >
        <p className="text-xs font-semibold text-brand">
          Passo {index + 1} de {steps.length}
        </p>
        <div aria-live="polite" className="flex flex-col gap-1">
          <h2 className="text-base font-bold">{step.title}</h2>
          <p className="text-sm text-muted-foreground">{step.text}</p>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <Button type="button" variant="ghost" size="sm" className="px-2" onClick={onFinish}>
            Pular tour
          </Button>
          <div className="flex gap-2">
            {index > 0 && (
              <Hint label="Passo anterior">
                <Button type="button" variant="outline" size="sm" className="px-3" aria-label="Passo anterior" onClick={() => setIndex(index - 1)}>
                  <ArrowLeft aria-hidden="true" />
                </Button>
              </Hint>
            )}
            <Button type="button" size="sm" autoFocus onClick={() => (isLast ? onFinish() : setIndex(index + 1))}>
              {isLast ? "Concluir" : "Próximo"}
              {!isLast && <ArrowRight aria-hidden="true" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PageTour(props: PageTourProps) {
  return createPortal(<Tour {...props} />, document.body);
}
