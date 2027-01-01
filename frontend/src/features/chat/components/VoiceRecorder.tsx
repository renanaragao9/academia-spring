"use client";

import { Send, Trash2 } from "lucide-react";
import { useEffect, useEffectEvent, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { formatSeconds } from "@/features/chat/utils/chat";
import { toast } from "@/lib/toast";

const TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
const EXTENSIONS: Record<string, string> = { "audio/webm": "webm", "audio/mp4": "m4a", "audio/ogg": "ogg" };

export function mediaErrorMessage(error: unknown): string {
  return error instanceof DOMException && error.name === "NotAllowedError" ? "Permita o acesso nas configurações do navegador." : "Não foi possível acessar o aparelho. É preciso abrir o site por https.";
}

async function record(): Promise<{ recorder: MediaRecorder; stream: MediaStream }> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mimeType = TYPES.find((type) => MediaRecorder.isTypeSupported(type));

  return { stream, recorder: new MediaRecorder(stream, mimeType ? { mimeType } : undefined) };
}

export function VoiceRecorder({ onSend, onCancel }: { onSend: (file: File) => void; onCancel: () => void }) {
  const recorderRef = useRef<MediaRecorder | null>(null);
  const isKeptRef = useRef(false);
  const [seconds, setSeconds] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const finish = useEffectEvent((file: File) => onSend(file));
  const cancel = useEffectEvent(() => onCancel());

  useEffect(() => {
    let isActive = true;
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setInterval> | undefined;
    const chunks: Blob[] = [];

    record().then(
      (opened) => {
        stream = opened.stream;
        if (!isActive) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        const { recorder } = opened;
        recorderRef.current = recorder;
        recorder.ondataavailable = ({ data }) => {
          if (data.size > 0) chunks.push(data);
        };
        recorder.onstop = () => {
          if (!isActive || !isKeptRef.current) return;
          const type = (recorder.mimeType || "audio/webm").split(";")[0];
          finish(new File(chunks, `audio.${EXTENSIONS[type] ?? "webm"}`, { type }));
        };
        recorder.start();
        setIsReady(true);
        timer = setInterval(() => setSeconds((current) => current + 1), 1000);
      },
      (caught) => {
        if (!isActive) return;
        toast.error(mediaErrorMessage(caught));
        cancel();
      },
    );

    return () => {
      isActive = false;
      clearInterval(timer);
      if (recorderRef.current?.state === "recording") recorderRef.current.stop();
      recorderRef.current = null;
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  function send(): void {
    isKeptRef.current = true;
    recorderRef.current?.stop();
  }

  return (
    <div className="flex min-h-11 flex-1 items-center gap-3">
      <Button type="button" variant="outline" size="icon" className="size-11 rounded-full" aria-label="Descartar áudio" onClick={onCancel}>
        <Trash2 />
      </Button>
      {isReady && <span className="size-3 animate-pulse rounded-full bg-red-600" aria-hidden="true" />}
      <span role="status" className="flex-1 text-sm font-medium tabular-nums">
        {isReady ? `Gravando ${formatSeconds(seconds)}` : "Permita o uso do microfone"}
      </span>
      <Button type="button" size="icon" className="size-11 rounded-full" aria-label="Enviar áudio" disabled={!isReady || seconds < 1} onClick={send}>
        <Send />
      </Button>
    </div>
  );
}
