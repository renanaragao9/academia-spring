import type { Configuration } from "@/features/configuration/types/configurationTypes";
import { api } from "@/lib/api/client";
import type { Company } from "@/lib/auth/authTypes";

export const configurationService = {
  store: (payload: unknown) => api<Configuration>("configurations", { method: "POST", json: payload }),
  update: (id: number, payload: unknown) => api<Configuration>(`configurations/${id}`, { method: "PUT", json: payload }),
  uploadPhoto: (file: File) => {
    const body = new FormData();
    body.set("file", file);
    return api<Company>("configurations/photo", { method: "PUT", body });
  },
  removePhoto: () => api<Company>("configurations/photo", { method: "DELETE" }),
};
