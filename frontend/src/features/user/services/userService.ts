import type { UserPayload, UserRecord } from "@/features/user/types/userTypes";
import { api } from "@/lib/api/client";

export const userService = {
  store: (payload: UserPayload) => api<UserRecord>("users", { method: "POST", json: payload }),
  update: (id: number, payload: UserPayload) => api<UserRecord>(`users/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`users/${id}`, { method: "DELETE" }),
};
