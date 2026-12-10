import type { PlanType, PlanTypePayload } from "@/features/plan-type/types/planTypeTypes";
import { api } from "@/lib/api/client";

export const planTypeService = {
  store: (payload: PlanTypePayload) => api<PlanType>("plan-types", { method: "POST", json: payload }),
  update: (id: number, payload: PlanTypePayload) => api<PlanType>(`plan-types/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`plan-types/${id}`, { method: "DELETE" }),
};
