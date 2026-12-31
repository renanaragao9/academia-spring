"use client";

import { ChevronLeft, ChevronRight, Download } from "lucide-react";
import Image from "next/image";
import type { KeyboardEvent } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface ChatLightboxProps {
  urls: string[];
  current: string;
  onChange: (url: string) => void;
  onClose: () => void;
}

export function ChatLightbox({ urls, current, onChange, onClose }: ChatLightboxProps) {
  const index = urls.indexOf(current);
  const previous = index > 0 ? urls[index - 1] : undefined;
  const next = index >= 0 ? urls[index + 1] : undefined;

  function handleKeyDown(event: KeyboardEvent): void {
    const target = event.key === "ArrowLeft" ? previous : event.key === "ArrowRight" ? next : undefined;
    if (target) onChange(target);
  }

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-4xl" onKeyDown={handleKeyDown}>
        <DialogHeader>
          <DialogTitle>{index >= 0 && urls.length > 1 ? `Imagem ${index + 1} de ${urls.length}` : "Imagem"}</DialogTitle>
          <DialogDescription className="sr-only">Imagem da conversa ampliada</DialogDescription>
        </DialogHeader>
        <div className="relative flex items-center justify-center">
          <Image src={current} alt="Imagem da conversa" width={1920} height={1440} unoptimized className="h-auto max-h-[70dvh] w-auto max-w-full rounded-lg object-contain" />
          {previous && (
            <Button type="button" size="icon" variant="secondary" className="absolute left-2 rounded-full" aria-label="Imagem anterior" onClick={() => onChange(previous)}>
              <ChevronLeft />
            </Button>
          )}
          {next && (
            <Button type="button" size="icon" variant="secondary" className="absolute right-2 rounded-full" aria-label="Próxima imagem" onClick={() => onChange(next)}>
              <ChevronRight />
            </Button>
          )}
        </div>
        <Button asChild variant="outline" className="w-fit self-center">
          <a href={current} download target="_blank" rel="noopener noreferrer">
            <Download /> Baixar
          </a>
        </Button>
      </DialogContent>
    </Dialog>
  );
}
