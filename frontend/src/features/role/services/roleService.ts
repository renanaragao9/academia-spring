import type { Role, RolePayload } from "@/features/role/types/roleTypes";
import { api } from "@/lib/api/client";

export const roleService = {
  store: (payload: RolePayload) => api<Role>("roles", { method: "POST", json: payload }),
  update: (id: number, payload: RolePayload) => api<Role>(`roles/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`roles/${id}`, { method: "DELETE" }),
};
