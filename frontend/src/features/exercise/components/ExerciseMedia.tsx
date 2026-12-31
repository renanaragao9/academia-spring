"use client";

import { Dumbbell } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface ExerciseMediaProps {
  name: string;
  imagePath: string | null;
  gifPath: string | null;
}

export function ExerciseMedia({ name, imagePath, gifPath }: ExerciseMediaProps) {
  const [open, setOpen] = useState(false);
  const thumbnail = imagePath ?? gifPath;

  if (!thumbnail) {
    return (
      <span className="flex size-16 shrink-0 items-center justify-center rounded-sm bg-brand/15 text-brand">
        <Dumbbell className="size-6" aria-hidden="true" />
      </span>
    );
  }

  return (
    <>
      <button type="button" className="shrink-0 cursor-pointer overflow-hidden rounded-sm bg-white outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label={`Ver execução de ${name}`} onClick={() => setOpen(true)}>
        <Image src={thumbnail} alt="" width={64} height={64} unoptimized className="size-16 object-contain" />
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{name}</DialogTitle>
            <DialogDescription>Demonstração do exercício.</DialogDescription>
          </DialogHeader>
          {[imagePath, gifPath].map(
            (path) =>
              path && <Image key={path} src={path} alt={name} width={480} height={480} unoptimized className="mx-auto h-auto w-full max-w-md rounded-sm bg-white object-contain" />,
          )}
          <DialogFooter>
            <Button variant="outline" className="h-10 w-full px-4 sm:w-auto" onClick={() => setOpen(false)}>
              Fechar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
