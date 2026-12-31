"use client";

import { Camera, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

interface WebcamCaptureProps {
  onCapture: (file: File) => void;
  disabled?: boolean;
}

function useHasCamera(): boolean {
  const [hasCamera, setHasCamera] = useState(false);

  useEffect(() => {
    const media = navigator.mediaDevices;
    if (!media?.enumerateDevices) return;

    let active = true;
    const check = () =>
      media
        .enumerateDevices()
        .then((devices) => active && setHasCamera(devices.some((device) => device.kind === "videoinput")))
        .catch(() => active && setHasCamera(false));

    check();
    media.addEventListener?.("devicechange", check);
    return () => {
      active = false;
      media.removeEventListener?.("devicechange", check);
    };
  }, []);

  return hasCamera;
}

export function WebcamCapture({ onCapture, disabled = false }: WebcamCaptureProps) {
  const hasCamera = useHasCamera();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    let stream: MediaStream | null = null;
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false })
      .then((opened) => {
        if (cancelled) {
          opened.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = opened;
        if (videoRef.current) videoRef.current.srcObject = opened;
      })
      .catch(() => {
        if (cancelled) return;
        setError("Não foi possível abrir a câmera. Verifique a permissão do navegador.");
        setIsOpen(false);
      });

    return () => {
      cancelled = true;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [isOpen]);

  function open(): void {
    setError(null);
    setIsReady(false);
    setIsOpen(true);
  }

  function capture(): void {
    const video = videoRef.current;
    if (!video) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return setError("Não foi possível capturar a foto. Tente de novo.");
        onCapture(new File([blob], "webcam.jpg", { type: "image/jpeg" }));
        setIsOpen(false);
      },
      "image/jpeg",
      0.9,
    );
  }

  if (!hasCamera) return null;

  return (
    <div className="flex flex-col gap-2">
      {isOpen ? (
        <>
          <video ref={videoRef} autoPlay playsInline muted onLoadedMetadata={() => setIsReady(true)} aria-label="Imagem da câmera" className="aspect-video w-full -scale-x-100 rounded-sm bg-black object-contain" />
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>
              <X /> Cancelar
            </Button>
            <Button type="button" onClick={capture} disabled={disabled || !isReady}>
              <Camera /> Capturar
            </Button>
          </div>
        </>
      ) : (
        <Button type="button" variant="outline" className="w-full sm:w-auto sm:self-start" onClick={open} disabled={disabled}>
          <Camera /> Tirar foto com a webcam
        </Button>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
