"use client";

import { Camera, Check, RotateCcw, SwitchCamera } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { mediaErrorMessage } from "@/features/chat/components/VoiceRecorder";

const openCamera = async (facingMode: "user" | "environment") => navigator.mediaDevices.getUserMedia({ video: { facingMode, width: { ideal: 1280 } }, audio: false });

export function ChatCameraDialog({ onCapture, onClose }: { onCapture: (file: File) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [facing, setFacing] = useState<"user" | "environment">("environment");
  const [error, setError] = useState<string | null>(null);
  const [shot, setShot] = useState<{ file: File; url: string } | null>(null);
  const hasShot = shot !== null;

  useEffect(() => {
    if (hasShot) return;

    let isActive = true;
    let stream: MediaStream | null = null;
    openCamera(facing).then(
      (opened) => {
        stream = opened;
        if (!isActive) opened.getTracks().forEach((track) => track.stop());
        else if (videoRef.current) videoRef.current.srcObject = opened;
      },
      (caught) => isActive && setError(mediaErrorMessage(caught)),
    );

    return () => {
      isActive = false;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [facing, hasShot]);

  useEffect(() => {
    if (!shot) return;

    return () => URL.revokeObjectURL(shot.url);
  }, [shot]);

  function capture(): void {
    const video = videoRef.current;
    if (!video?.videoWidth) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob((blob) => blob && setShot({ file: new File([blob], "foto.jpg", { type: "image/jpeg" }), url: URL.createObjectURL(blob) }), "image/jpeg", 0.9);
  }

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Tirar foto</DialogTitle>
          <DialogDescription>Você pode escrever um texto antes de enviar.</DialogDescription>
        </DialogHeader>
        {error ? (
          <p role="alert" className="py-10 text-center text-destructive">
            {error}
          </p>
        ) : shot ? (
          <Image src={shot.url} alt="Foto tirada agora" width={1280} height={720} unoptimized className="h-auto max-h-[60dvh] w-full rounded-xl bg-black object-contain" />
        ) : (
          <video ref={videoRef} autoPlay playsInline muted aria-label="Imagem da câmera" className="max-h-[60dvh] min-h-48 w-full rounded-xl bg-black object-contain" />
        )}
        <div className="flex flex-wrap justify-center gap-3">
          {shot ? (
            <>
              <Button type="button" variant="outline" onClick={() => setShot(null)}>
                <RotateCcw /> Tirar outra
              </Button>
              <Button
                type="button"
                onClick={() => {
                  onCapture(shot.file);
                  onClose();
                }}
              >
                <Check /> Usar foto
              </Button>
            </>
          ) : (
            <>
              <Button type="button" variant="outline" disabled={error !== null} onClick={() => setFacing(facing === "user" ? "environment" : "user")}>
                <SwitchCamera /> Trocar câmera
              </Button>
              <Button type="button" disabled={error !== null} onClick={capture}>
                <Camera /> Tirar foto
              </Button>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
