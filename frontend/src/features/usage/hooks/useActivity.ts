import { useEffect, useRef } from "react";

import { clickLabel } from "@/features/usage/utils/usage";

const TICK_SECONDS = 15;
const IDLE_MS = 120_000;

interface ActivityOptions {
  screen: string;
  selector: (screen: string) => string;
  onView: (screen: string) => void;
  onClick: (screen: string, label: string) => void;
  onTime: (screen: string, seconds: number) => void;
  onFlush: () => void;
  onHide?: () => void;
}

export function useActivity(options: ActivityOptions): void {
  const optionsRef = useRef(options);
  const viewedRef = useRef("");

  useEffect(() => {
    optionsRef.current = options;
  });

  useEffect(() => {
    if (viewedRef.current === options.screen) return;
    viewedRef.current = options.screen;
    optionsRef.current.onView(options.screen);
  }, [options.screen]);

  useEffect(() => {
    let lastActivity = Date.now();
    let ticks = 0;

    const active = () => {
      lastActivity = Date.now();
    };
    const click = (event: MouseEvent) => {
      active();
      const { screen, selector, onClick } = optionsRef.current;
      const element = (event.target as Element).closest<HTMLElement>(selector(screen));
      if (!element || element.getAttribute("role") === "combobox") return;
      const icon = element.querySelector("svg")?.getAttribute("class") ?? "";
      const label = clickLabel(element.textContent ?? "", icon, element.dataset.track);
      if (label) onClick(screen, label);
    };
    const hide = () => {
      if (document.visibilityState !== "hidden") return;
      optionsRef.current.onHide?.();
      optionsRef.current.onFlush();
    };
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() - lastActivity < IDLE_MS) optionsRef.current.onTime(optionsRef.current.screen, TICK_SECONDS);
      if (++ticks % 2 === 0) optionsRef.current.onFlush();
    }, TICK_SECONDS * 1000);

    document.addEventListener("click", click, true);
    document.addEventListener("keydown", active);
    document.addEventListener("pointerdown", active);
    document.addEventListener("pointermove", active);
    document.addEventListener("scroll", active, true);
    document.addEventListener("visibilitychange", hide);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("click", click, true);
      document.removeEventListener("keydown", active);
      document.removeEventListener("pointerdown", active);
      document.removeEventListener("pointermove", active);
      document.removeEventListener("scroll", active, true);
      document.removeEventListener("visibilitychange", hide);
      optionsRef.current.onFlush();
    };
  }, []);
}
