import type { Exercise, ExercisePayload } from "@/features/exercise/types/exerciseTypes";
import { api } from "@/lib/api/client";

export const exerciseService = {
  store: (payload: ExercisePayload) => api<Exercise>("exercises", { method: "POST", json: payload }),
  update: (id: number, payload: ExercisePayload) => api<Exercise>(`exercises/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`exercises/${id}`, { method: "DELETE" }),
};
