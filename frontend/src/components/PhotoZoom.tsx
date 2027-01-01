"use client";

import { ZoomIn } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Hint } from "@/components/ui/tooltip";

interface PhotoZoomProps {
  name: string;
  imagePath: string | null;
  children: ReactNode;
}

export function PhotoZoom({ name, imagePath, children }: PhotoZoomProps) {
  if (!imagePath) return children;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Hint label="Ampliar foto">
          <button type="button" aria-label={`Ampliar foto de ${name}`} className="group/photo relative z-1 shrink-0 cursor-zoom-in rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring">
            {children}
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white opacity-0 transition-opacity group-hover/photo:opacity-100 group-focus-visible/photo:opacity-100">
              <ZoomIn className="size-1/2 max-h-7 max-w-7" aria-hidden="true" />
            </span>
          </button>
        </Hint>
      </DialogTrigger>
      <DialogContent className="w-[min(calc(100%-2rem),80dvh)] sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="truncate pr-8">{name}</DialogTitle>
          <DialogDescription className="sr-only">Foto ampliada</DialogDescription>
        </DialogHeader>
        <div className="relative aspect-square w-full overflow-hidden rounded-sm bg-muted">
          <Image src={imagePath} alt={`Foto de ${name}`} fill unoptimized className="object-contain" />
        </div>
      </DialogContent>
    </Dialog>
  );
}
