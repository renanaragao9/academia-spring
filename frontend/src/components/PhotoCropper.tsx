"use client";

import { ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, type Dispatch, type KeyboardEvent, type PointerEvent, type SetStateAction } from "react";

import { useFilePreview } from "@/components/FileDropzone";
import { CROP_VIEW, MAX_ZOOM, cropScale, imageEdgeColor, moveCrop, startCrop, zoomCrop, type PhotoCrop } from "@/lib/photoCrop";
import { cn } from "@/lib/utils";

const KEY_STEP = 10;
const KEY_MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-KEY_STEP, 0],
  ArrowRight: [KEY_STEP, 0],
  ArrowUp: [0, -KEY_STEP],
  ArrowDown: [0, KEY_STEP],
};

interface PhotoCropperProps {
  file: File;
  crop: PhotoCrop | null;
  onChange: Dispatch<SetStateAction<PhotoCrop | null>>;
  onError: () => void;
  disabled?: boolean;
  canFit?: boolean;
}

export function PhotoCropper({ file, crop, onChange, onError, disabled = false, canFit = false }: PhotoCropperProps) {
  const url = useFilePreview(file);
  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || disabled) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      onChange((current) => current && zoomCrop(current, current.zoom - event.deltaY / 500));
    };
    frame.addEventListener("wheel", handleWheel, { passive: false });
    return () => frame.removeEventListener("wheel", handleWheel);
  }, [disabled, onChange]);

  function moveBy(x: number, y: number): void {
    onChange((current) => current && moveCrop(current, current.x + x, current.y + y));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>): void {
    if (disabled) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
    if (!dragRef.current) return;
    moveBy(event.clientX - dragRef.current.x, event.clientY - dragRef.current.y);
    dragRef.current = { x: event.clientX, y: event.clientY };
  }

  function stopDragging(): void {
    dragRef.current = null;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const move = KEY_MOVES[event.key];
    if (!move || disabled) return;
    event.preventDefault();
    moveBy(...move);
  }

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-center text-sm text-muted-foreground">Arraste a foto para posicionar e use o controle para ampliar.</p>
      <div
        ref={frameRef}
        role="group"
        tabIndex={0}
        aria-label="Posição da foto. Use as setas para mover."
        className={cn("relative shrink-0 cursor-grab touch-none overflow-hidden rounded-sm outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing", canFit ? "bg-muted" : "bg-black")}
        style={{ width: CROP_VIEW, height: CROP_VIEW, backgroundColor: canFit ? (crop?.background ?? undefined) : undefined }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        onKeyDown={handleKeyDown}
      >
        {url && (
          <Image
            src={url}
            width={crop?.width ?? CROP_VIEW}
            height={crop?.height ?? CROP_VIEW}
            unoptimized
            alt="Foto a ajustar"
            draggable={false}
            onLoad={(event) => {
              const { naturalWidth, naturalHeight } = event.currentTarget;
              const background = canFit ? imageEdgeColor(event.currentTarget) : undefined;
              onChange((current) => current ?? startCrop(naturalWidth, naturalHeight, canFit, background));
            }}
            onError={onError}
            className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
            style={crop ? { width: crop.width, height: crop.height, transform: `translate(-50%, -50%) translate(${crop.x}px, ${crop.y}px) scale(${cropScale(crop)})` } : { visibility: "hidden" }}
          />
        )}
        <div className="pointer-events-none absolute inset-0 rounded-full shadow-[0_0_0_999px_rgba(0,0,0,0.55)] ring-2 ring-white/70" />
      </div>
      <div className="flex w-full max-w-70 items-center gap-3 text-muted-foreground">
        <ZoomOut className="size-4 shrink-0" aria-hidden="true" />
        <input
          type="range"
          min={crop?.minZoom ?? 1}
          max={MAX_ZOOM}
          step={0.01}
          value={crop?.zoom ?? 1}
          disabled={disabled || !crop}
          onChange={(event) => {
            const zoom = Number(event.target.value);
            onChange((current) => current && zoomCrop(current, zoom));
          }}
          aria-label="Ampliar foto"
          className="w-full cursor-pointer accent-brand"
        />
        <ZoomIn className="size-4 shrink-0" aria-hidden="true" />
      </div>
    </div>
  );
}
