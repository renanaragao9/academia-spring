import type { Catalog, CatalogImport, Exercise, ExerciseMediaKind, ExercisePayload } from "@/features/exercise/types/exerciseTypes";
import { api } from "@/lib/api/client";

export const exerciseService = {
  store: (payload: ExercisePayload) => api<Exercise>("exercises", { method: "POST", json: payload }),
  update: (id: number, payload: ExercisePayload) => api<Exercise>(`exercises/${id}`, { method: "PUT", json: payload }),
  upload: (id: number, kind: ExerciseMediaKind, file: File) => {
    const body = new FormData();
    body.set("file", file);
    return api<Exercise>(`exercises/${id}/${kind}`, { method: "PUT", body });
  },
  catalog: () => api<Catalog>("exercises/catalog"),
  importCatalog: () => api<CatalogImport>("exercises/import", { method: "POST" }),
  remove: (id: number) => api<null>(`exercises/${id}`, { method: "DELETE" }),
};
