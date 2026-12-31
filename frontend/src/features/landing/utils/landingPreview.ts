import type { Landing } from "@/features/landing/types/landingTypes";

export const PREVIEW_PATH = "/previa-pagina";
export const PREVIEW_READY = "landing-preview-ready";
export const PREVIEW_UPDATE = "landing-preview-update";

export interface PreviewMessage {
  type: typeof PREVIEW_UPDATE;
  landing: Landing;
}

export const previewPhotoUrl = (name: string) => `/bff/configurations/landing/photos/${name}`;
