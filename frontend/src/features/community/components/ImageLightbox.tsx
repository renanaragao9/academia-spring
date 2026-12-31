import Image from "next/image";

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function ImageLightbox({ imagePath, title, onClose }: { imagePath: string; title: string; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle className="truncate pr-8">{title}</DialogTitle>
          <DialogDescription className="sr-only">Foto da publicação ampliada</DialogDescription>
        </DialogHeader>
        <Image src={imagePath} alt="Foto da publicação" width={1920} height={1440} unoptimized className="mx-auto h-auto max-h-[75dvh] w-auto max-w-full rounded-lg object-contain" />
      </DialogContent>
    </Dialog>
  );
}
