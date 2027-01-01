"use client";

import { Loader2, Pause, Play } from "lucide-react";
import { useRef, useState } from "react";

import { Hint } from "@/components/ui/tooltip";
import { useBlobUrl } from "@/features/chat/hooks/useBlobUrl";
import { formatSeconds } from "@/features/chat/utils/chat";
import { playExclusive } from "@/features/chat/utils/exclusiveAudio";
import { cn } from "@/lib/utils";

const RATES = [1, 1.5, 2];
const END_OF_TIME = 1e101;

export function AudioPlayer({ src, className }: { src: string; className?: string }) {
  const { url, hasFailed } = useBlobUrl(src);
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [rate, setRate] = useState(1);

  function measure(): void {
    const audio = audioRef.current;
    if (!audio || length > 0) return;
    if (audio.duration === Infinity) {
      audio.currentTime = END_OF_TIME;
      return;
    }
    if (!Number.isFinite(audio.duration)) return;
    setLength(audio.duration);
    if (audio.currentTime > 0) audio.currentTime = 0;
  }

  function toggle(): void {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) playExclusive(audio).catch(() => setIsPlaying(false));
    else audio.pause();
  }

  function changeRate(): void {
    const next = RATES[(RATES.indexOf(rate) + 1) % RATES.length];
    setRate(next);
    if (audioRef.current) audioRef.current.playbackRate = next;
  }

  function seek(value: number): void {
    setTime(value);
    if (audioRef.current) audioRef.current.currentTime = value;
  }

  if (hasFailed) return <p className="text-sm text-muted-foreground">Áudio indisponível.</p>;

  return (
    <div className={cn("flex w-64 max-w-full items-center gap-2 rounded-full bg-background/70 py-1.5 pr-3 pl-1.5", className)}>
      {url && (
        <audio
          ref={audioRef}
          src={url}
          preload="metadata"
          onLoadedMetadata={measure}
          onDurationChange={measure}
          onTimeUpdate={() => length > 0 && setTime(audioRef.current?.currentTime ?? 0)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => {
            setIsPlaying(false);
            seek(0);
          }}
        />
      )}
      <Hint label={isPlaying ? "Pausar áudio" : "Tocar áudio"}>
        <button type="button" disabled={!url} onClick={toggle} aria-label={isPlaying ? "Pausar áudio" : "Tocar áudio"} className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full bg-brand text-brand-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          {!url ? <Loader2 className="size-4 animate-spin" /> : isPlaying ? <Pause className="size-4 fill-current" /> : <Play className="ml-0.5 size-4 fill-current" />}
        </button>
      </Hint>
      <input type="range" min={0} max={length || 1} step={0.1} value={Math.min(time, length || 1)} disabled={!length} aria-label="Posição do áudio" onChange={(event) => seek(Number(event.target.value))} className="h-1.5 min-w-0 flex-1 cursor-pointer accent-brand" />
      <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatSeconds(isPlaying || time > 0 ? time : length)}</span>
      <Hint label="Velocidade">
        <button type="button" onClick={changeRate} aria-label={`Velocidade ${rate}x`} className="shrink-0 cursor-pointer rounded-full bg-muted px-2 py-1 text-xs font-bold text-muted-foreground hover:text-foreground">
          {rate}x
        </button>
      </Hint>
    </div>
  );
}
