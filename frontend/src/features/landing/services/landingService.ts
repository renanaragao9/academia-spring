import type { Landing, LandingSettings } from "@/features/landing/types/landingTypes";
import { api } from "@/lib/api/client";

export const landingService = {
  update: (settings: LandingSettings) => api<Landing>("configurations/landing", { method: "PUT", json: settings }),
  uploadPhoto: (file: File) => {
    const body = new FormData();
    body.append("file", file);

    return api<{ name: string }>("configurations/landing/photos", { method: "PUT", body });
  },
};
