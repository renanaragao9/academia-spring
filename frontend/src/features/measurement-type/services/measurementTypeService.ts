import type { MeasurementType, MeasurementTypePayload } from "@/features/measurement-type/types/measurementTypeTypes";
import { api } from "@/lib/api/client";

export const measurementTypeService = {
  store: (payload: MeasurementTypePayload) => api<MeasurementType>("measurement-types", { method: "POST", json: payload }),
  update: (id: number, payload: MeasurementTypePayload) => api<MeasurementType>(`measurement-types/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`measurement-types/${id}`, { method: "DELETE" }),
};
