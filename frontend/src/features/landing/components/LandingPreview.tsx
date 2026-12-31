"use client";

import { useEffect, useState, type MouseEvent } from "react";

import { LandingPage } from "@/features/landing/components/LandingPage";
import type { Landing } from "@/features/landing/types/landingTypes";
import { PREVIEW_READY, PREVIEW_UPDATE, previewPhotoUrl, type PreviewMessage } from "@/features/landing/utils/landingPreview";

export function LandingPreview() {
  const [landing, setLanding] = useState<Landing | null>(null);

  useEffect(() => {
    if (window.parent === window) return;

    function handleMessage(event: MessageEvent<PreviewMessage>): void {
      if (event.origin === window.location.origin && event.source === window.parent && event.data?.type === PREVIEW_UPDATE) setLanding(event.data.landing);
    }

    window.addEventListener("message", handleMessage);
    window.parent.postMessage({ type: PREVIEW_READY }, window.location.origin);

    return () => window.removeEventListener("message", handleMessage);
  }, []);

  function keepInside(event: MouseEvent<HTMLDivElement>): void {
    const link = (event.target as Element).closest("a");
    if (link && !link.getAttribute("href")?.startsWith("#")) event.preventDefault();
  }

  if (!landing) return null;

  return (
    <div className="flex flex-1 flex-col" onClickCapture={keepInside}>
      <LandingPage company={landing.company} images={{ logo: landing.logoPath, photo: previewPhotoUrl }} />
    </div>
  );
}
