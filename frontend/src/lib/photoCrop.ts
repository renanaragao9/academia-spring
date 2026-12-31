export const CROP_VIEW = 280;
export const MAX_ZOOM = 4;

const OUTPUT_SIZE = 512;
const SAMPLE_SIZE = 16;

export interface PhotoCrop {
  width: number;
  height: number;
  zoom: number;
  minZoom: number;
  x: number;
  y: number;
  background: string | null;
}

export function startCrop(width: number, height: number, canFit = false, background: string | null = "#ffffff"): PhotoCrop {
  const minZoom = canFit ? Math.min(width, height) / Math.hypot(width, height) : 1;

  return { width, height, zoom: width === height ? 1 : minZoom, minZoom, x: 0, y: 0, background };
}

export function edgeColor(pixels: Uint8ClampedArray, size: number): string | null {
  const total = [0, 0, 0];
  let count = 0;

  for (let index = 0; index < size * size; index++) {
    const column = index % size;
    const row = Math.floor(index / size);
    if (column > 0 && column < size - 1 && row > 0 && row < size - 1) continue;
    if (pixels[index * 4 + 3] < 250) return null;
    total.forEach((_, channel) => (total[channel] += pixels[index * 4 + channel]));
    count++;
  }

  return `rgb(${total.map((sum) => Math.round(sum / count)).join(", ")})`;
}

export function imageEdgeColor(image: HTMLImageElement): string | null {
  const canvas = document.createElement("canvas");
  canvas.width = SAMPLE_SIZE;
  canvas.height = SAMPLE_SIZE;
  const context = canvas.getContext("2d");
  if (!context) return null;
  context.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);

  return edgeColor(context.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data, SAMPLE_SIZE);
}

export function cropScale({ width, height, zoom }: PhotoCrop): number {
  return (CROP_VIEW / Math.min(width, height)) * zoom;
}

export function moveCrop(crop: PhotoCrop, x: number, y: number): PhotoCrop {
  const scale = cropScale(crop);
  const limitX = Math.max(0, (crop.width * scale - CROP_VIEW) / 2);
  const limitY = Math.max(0, (crop.height * scale - CROP_VIEW) / 2);

  return { ...crop, x: Math.min(limitX, Math.max(-limitX, x)), y: Math.min(limitY, Math.max(-limitY, y)) };
}

export function zoomCrop(crop: PhotoCrop, next: number): PhotoCrop {
  const zoom = Math.min(MAX_ZOOM, Math.max(crop.minZoom, next));
  const ratio = zoom / crop.zoom;

  return moveCrop({ ...crop, zoom }, crop.x * ratio, crop.y * ratio);
}

export function cropArea(crop: PhotoCrop): { x: number; y: number; side: number } {
  const scale = cropScale(crop);

  return {
    x: crop.width / 2 - (CROP_VIEW / 2 + crop.x) / scale,
    y: crop.height / 2 - (CROP_VIEW / 2 + crop.y) / scale,
    side: CROP_VIEW / scale,
  };
}

export async function cropPhoto(file: File, crop: PhotoCrop): Promise<File> {
  const { x, y, side } = cropArea(crop);
  const bitmap = await createImageBitmap(file);
  const canvas = document.createElement("canvas");
  canvas.width = OUTPUT_SIZE;
  canvas.height = OUTPUT_SIZE;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas indisponível.");
  if (crop.background) {
    context.fillStyle = crop.background;
    context.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  }
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, x, y, side, side, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
  bitmap.close();

  const type = crop.background ? "image/jpeg" : "image/png";
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));
  if (!blob) throw new Error("Recorte indisponível.");

  return new File([blob], crop.background ? "foto.jpg" : "foto.png", { type });
}
