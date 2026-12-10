import type { TrainingDivision, TrainingDivisionPayload } from "@/features/training-division/types/trainingDivisionTypes";
import { api } from "@/lib/api/client";

export const trainingDivisionService = {
  store: (payload: TrainingDivisionPayload) => api<TrainingDivision>("training-divisions", { method: "POST", json: payload }),
  update: (id: number, payload: TrainingDivisionPayload) => api<TrainingDivision>(`training-divisions/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`training-divisions/${id}`, { method: "DELETE" }),
};
