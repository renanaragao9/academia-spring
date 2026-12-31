"use client";

import { Check, CircleCheck, ImageUp, Loader2, Move } from "lucide-react";

import Image from "next/image";

import { FileDropzone, useFilePreview } from "@/components/FileDropzone";
import { PhotoCropper } from "@/components/PhotoCropper";
import { Button } from "@/components/ui/button";
import { WebcamCapture } from "@/components/WebcamCapture";
import { MEDIA_TYPES } from "@/lib/media";
import type { PhotoPickerState } from "@/lib/usePhotoPicker";

interface PhotoPickerProps {
  id: string;
  picker: PhotoPickerState;
  currentUrl?: string | null;
  disabled: boolean;
  isSaving?: boolean;
  onConfirm?: () => void;
  confirmedHint?: string;
  canFit?: boolean;
  hasWebcam?: boolean;
}

function RoundPhoto({ url, alt }: { url: string | null; alt: string }) {
  return <span className="relative size-40 shrink-0 overflow-hidden rounded-full bg-muted ring-4 ring-brand/30">{url && <Image src={url} alt={alt} fill unoptimized className="object-cover" />}</span>;
}

function ConfirmedPhoto({ file, hint }: { file: File; hint?: string }) {
  const url = useFilePreview(file);

  return (
    <div role="status" className="flex flex-col items-center gap-3 text-center">
      <RoundPhoto url={url} alt="Foto escolhida" />
      <p className="flex items-center gap-2 font-semibold">
        <CircleCheck className="size-5 text-brand" aria-hidden="true" /> Foto confirmada
      </p>
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function PhotoPicker({ id, picker, currentUrl, disabled, isSaving = false, onConfirm, confirmedHint, canFit, hasWebcam = true }: PhotoPickerProps) {
  if (picker.confirmed) {
    return (
      <>
        <ConfirmedPhoto file={picker.confirmed} hint={confirmedHint} />
        <div className="flex flex-col justify-center gap-2 sm:flex-row">
          <Button type="button" variant="outline" disabled={disabled} onClick={picker.adjust}>
            <Move /> Ajustar posição
          </Button>
          <Button type="button" variant="outline" disabled={disabled} onClick={() => picker.choose(null)}>
            <ImageUp /> Escolher outra foto
          </Button>
        </div>
      </>
    );
  }

  if (picker.photo) {
    return (
      <>
        <PhotoCropper file={picker.photo} crop={picker.crop} onChange={picker.setCrop} onError={picker.refuse} disabled={disabled} canFit={canFit} />
        <div className="flex flex-col-reverse justify-center gap-2 sm:flex-row">
          <Button type="button" variant="outline" disabled={disabled} onClick={() => picker.choose(null)}>
            <ImageUp /> Escolher outra foto
          </Button>
          <Button type="button" disabled={disabled || !picker.crop} onClick={onConfirm ?? picker.confirm}>
            {isSaving ? <Loader2 className="animate-spin" /> : <Check />} {isSaving ? "Salvando..." : "Confirmar foto"}
          </Button>
        </div>
      </>
    );
  }

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      {currentUrl && (
        <div className="flex flex-col items-center gap-3">
          <RoundPhoto url={currentUrl} alt="Foto atual" />
          <span className="text-xs text-muted-foreground">Foto atual</span>
        </div>
      )}
      <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
        <FileDropzone id={id} label={currentUrl ? "Trocar foto" : "Escolher foto"} hint="JPG, PNG ou WEBP até 10 MB" accept={MEDIA_TYPES.image} file={null} onChange={picker.choose} error={picker.error} disabled={disabled} />
        {hasWebcam && <WebcamCapture onCapture={picker.choose} disabled={disabled} />}
      </div>
    </div>
  );
}
