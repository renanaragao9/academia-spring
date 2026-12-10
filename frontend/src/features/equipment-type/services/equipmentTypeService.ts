import type { EquipmentType, EquipmentTypePayload } from "@/features/equipment-type/types/equipmentTypeTypes";
import { api } from "@/lib/api/client";

export const equipmentTypeService = {
  store: (payload: EquipmentTypePayload) => api<EquipmentType>("equipment-types", { method: "POST", json: payload }),
  update: (id: number, payload: EquipmentTypePayload) => api<EquipmentType>(`equipment-types/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`equipment-types/${id}`, { method: "DELETE" }),
};
