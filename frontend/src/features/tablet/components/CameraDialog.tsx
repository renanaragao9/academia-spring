"use client";

import { Camera, Check, Loader2, RotateCcw, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { centerSquare } from "@/features/tablet/utils/tablet";

const COUNTDOWN_SECONDS = 3;
const PHOTO_SIDE = 800;
const BUTTON_CLASS = "h-18 min-w-56 text-xl font-extrabold";

interface CameraDialogProps {
  onSave: (file: File) => Promise<boolean>;
  onClose: () => void;
}

export function CameraDialog({ onSave, onClose }: CameraDialogProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [shot, setShot] = useState<{ file: File; url: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let isOpen = true;
    let stream: MediaStream | null = null;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      .then((opened) => {
        stream = opened;
        if (!isOpen) opened.getTracks().forEach((track) => track.stop());
        else if (videoRef.current) videoRef.current.srcObject = opened;
      })
      .catch(() => isOpen && setError("Não foi possível abrir a câmera. Peça ajuda na recepção."));

    return () => {
      isOpen = false;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    if (!shot) return;

    return () => URL.revokeObjectURL(shot.url);
  }, [shot]);

  const capture = useEffectEvent(() => {
    setCountdown(null);
    const video = videoRef.current;
    if (!video?.videoWidth) return;

    const { x, y, side } = centerSquare(video.videoWidth, video.videoHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = Math.min(PHOTO_SIDE, side);
    canvas.getContext("2d")?.drawImage(video, x, y, side, side, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (blob) setShot({ file: new File([blob], "foto.jpg", { type: "image/jpeg" }), url: URL.createObjectURL(blob) });
        else setError("Não foi possível tirar a foto. Tente de novo.");
      },
      "image/jpeg",
      0.9,
    );
  });

  useEffect(() => {
    if (countdown === null) return;
    const timer = setTimeout(() => (countdown > 1 ? setCountdown(countdown - 1) : capture()), 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  async function save(): Promise<void> {
    if (!shot) return;
    setIsSaving(true);
    if (await onSave(shot.file)) onClose();
    else setIsSaving(false);
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="camera-title" className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 overflow-y-auto bg-background p-6 text-center">
      <div className="flex flex-col gap-1">
        <h2 id="camera-title" className="text-4xl leading-tight font-extrabold tracking-tight">
          {shot ? "Ficou boa?" : "Sua foto"}
        </h2>
        <p role={error ? "alert" : undefined} className={error ? "text-xl font-bold text-destructive" : "text-xl font-medium text-foreground/80"}>
          {error ?? (shot ? "Ela aparece no seu perfil e para a equipe da academia." : "Fique com o rosto dentro do círculo.")}
        </p>
      </div>

      <div className="relative flex size-[min(52dvh,80vw)] shrink-0 items-center justify-center overflow-hidden rounded-full bg-card ring-4 ring-brand ring-offset-4 ring-offset-background">
        {!isReady && <IconCircle icon={Camera} size="xl" />}
        <video ref={videoRef} autoPlay playsInline muted onLoadedMetadata={() => setIsReady(true)} aria-label="Imagem da câmera" className="absolute inset-0 size-full object-cover" />
        {shot && <Image src={shot.url} alt="Foto tirada agora" fill unoptimized className="object-cover" />}
        {countdown !== null && (
          <span role="status" className="relative text-9xl font-extrabold text-white tabular-nums [text-shadow:0_2px_16px_rgb(0_0_0/0.8)]">
            {countdown}
          </span>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-4">
        {shot ? (
          <>
            <Button type="button" variant="outline" className={BUTTON_CLASS} disabled={isSaving} onClick={() => setShot(null)}>
              <RotateCcw className="size-7" /> Tirar outra
            </Button>
            <Button type="button" className={BUTTON_CLASS} disabled={isSaving} onClick={save}>
              {isSaving ? <Loader2 className="size-7 animate-spin" /> : <Check className="size-7" />} {isSaving ? "Salvando" : "Usar esta foto"}
            </Button>
          </>
        ) : (
          <>
            <Button type="button" variant="outline" className={BUTTON_CLASS} onClick={onClose}>
              <X className="size-7" /> Cancelar
            </Button>
            <Button
              type="button"
              className={BUTTON_CLASS}
              disabled={!isReady || countdown !== null}
              onClick={() => {
                setError(null);
                setCountdown(COUNTDOWN_SECONDS);
              }}
            >
              <Camera className="size-7" /> Tirar foto
            </Button>
          </>
        )}
        {shot && !isSaving && (
          <Button type="button" variant="ghost" className={BUTTON_CLASS} onClick={onClose}>
            <X className="size-7" /> Cancelar
          </Button>
        )}
      </div>
    </div>
  );
}
