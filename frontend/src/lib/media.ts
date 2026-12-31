export type MediaKind = "image" | "gif";

export const MEDIA_TYPES: Record<MediaKind, string[]> = {
  image: ["image/jpeg", "image/png", "image/webp"],
  gif: ["image/gif"],
};

const MAX_MEDIA_BYTES = 10 * 1024 * 1024;

export function validateMedia(kind: MediaKind, file: File | null): string | undefined {
  if (!file) return undefined;
  if (!MEDIA_TYPES[kind].includes(file.type)) return kind === "gif" ? "Envie um arquivo GIF." : "Envie uma imagem JPG, PNG ou WEBP.";
  if (file.size > MAX_MEDIA_BYTES) return "O arquivo deve ter no máximo 10 MB.";
  return undefined;
}
