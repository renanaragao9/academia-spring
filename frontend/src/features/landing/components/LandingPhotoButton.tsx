"use client";

import { ImageUp, Loader2 } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { landingService } from "@/features/landing/services/landingService";
import { ApiError } from "@/lib/api/errors";
import { MEDIA_TYPES, validateMedia } from "@/lib/media";
import { resizePhoto } from "@/lib/resizePhoto";
import { toast } from "@/lib/toast";

interface LandingPhotoButtonProps {
  label: string;
  limit: number;
  disabled: boolean;
  onUploaded: (name: string) => void;
}

export function LandingPhotoButton({ label, limit, disabled, onUploaded }: LandingPhotoButtonProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  async function upload(files: File[]): Promise<void> {
    if (files.length > limit) toast.warning(`Só cabem mais ${limit}. As outras fotos não foram enviadas.`);
    setIsUploading(true);
    try {
      for (const file of files.slice(0, limit)) {
        const invalid = validateMedia("image", file);
        if (invalid) {
          toast.error(`${file.name}: ${invalid}`);
          continue;
        }
        onUploaded((await landingService.uploadPhoto(await resizePhoto(file))).name);
      }
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Não foi possível enviar a foto. Tente outra imagem.");
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        hidden
        multiple={limit > 1}
        accept={MEDIA_TYPES.image.join(",")}
        aria-label={label}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          if (files.length > 0) void upload(files);
        }}
      />
      <Button type="button" variant="outline" className="self-start" disabled={disabled || isUploading || limit < 1} onClick={() => inputRef.current?.click()}>
        {isUploading ? <Loader2 className="animate-spin" /> : <ImageUp />} {isUploading ? "Enviando..." : label}
      </Button>
    </>
  );
}
