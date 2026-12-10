import type { MuscleGroup, MuscleGroupPayload } from "@/features/muscle-group/types/muscleGroupTypes";
import { api } from "@/lib/api/client";

export const muscleGroupService = {
  store: (payload: MuscleGroupPayload) => api<MuscleGroup>("muscle-groups", { method: "POST", json: payload }),
  update: (id: number, payload: MuscleGroupPayload) => api<MuscleGroup>(`muscle-groups/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`muscle-groups/${id}`, { method: "DELETE" }),
};
