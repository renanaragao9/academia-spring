"use client";

import { Monitor, Smartphone } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import type { Landing } from "@/features/landing/types/landingTypes";
import { PREVIEW_PATH, PREVIEW_READY, PREVIEW_UPDATE } from "@/features/landing/utils/landingPreview";

const DEVICES = [
  { id: "desktop", label: "Computador", icon: Monitor, width: 1280 },
  { id: "mobile", label: "Celular", icon: Smartphone, width: 390 },
] as const;

export function LandingPreviewFrame({ landing }: { landing: Landing }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [device, setDevice] = useState<(typeof DEVICES)[number]>(DEVICES[0]);
  const [box, setBox] = useState({ width: 0, height: 0 });
  const scale = box.width ? Math.min(1, box.width / device.width) : 1;

  const send = useCallback(() => frameRef.current?.contentWindow?.postMessage({ type: PREVIEW_UPDATE, landing }, window.location.origin), [landing]);

  useEffect(() => {
    function handleMessage(event: MessageEvent<{ type?: string }>): void {
      if (event.origin === window.location.origin && event.source === frameRef.current?.contentWindow && event.data?.type === PREVIEW_READY) send();
    }

    send();
    window.addEventListener("message", handleMessage);

    return () => window.removeEventListener("message", handleMessage);
  }, [send]);

  useEffect(() => {
    if (!boxRef.current) return;
    const observer = new ResizeObserver(([entry]) => setBox({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(boxRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <section aria-label="Prévia da página" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">Prévia</h2>
        <div role="group" aria-label="Tamanho da prévia" className="flex gap-1">
          {DEVICES.map((option) => (
            <Button key={option.id} type="button" size="sm" variant={device.id === option.id ? "secondary" : "ghost"} aria-pressed={device.id === option.id} onClick={() => setDevice(option)}>
              <option.icon /> {option.label}
            </Button>
          ))}
        </div>
      </div>
      <div ref={boxRef} className="relative h-[70vh] overflow-hidden rounded-sm border bg-muted">
        <iframe
          ref={frameRef}
          src={PREVIEW_PATH}
          title="Prévia da página institucional"
          className="absolute top-0 origin-top-left bg-background"
          style={{ width: device.width, height: box.height / scale, left: Math.max(0, (box.width - device.width * scale) / 2), transform: `scale(${scale})` }}
        />
      </div>
    </section>
  );
}
