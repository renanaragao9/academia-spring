import type { Configuration } from "@/features/configuration/types/configurationTypes";
import { api } from "@/lib/api/client";

export const configurationService = {
  store: (payload: unknown) => api<Configuration>("configurations", { method: "POST", json: payload }),
  update: (id: number, payload: unknown) => api<Configuration>(`configurations/${id}`, { method: "PUT", json: payload }),
};
