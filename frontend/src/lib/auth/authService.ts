import { api } from "@/lib/api/client";
import type { LoginCredentials, RegisterData, Session } from "@/lib/auth/authTypes";

export const authService = {
  enter: (credentials: LoginCredentials) => api<Session>("auth/enter", { method: "POST", json: credentials }),
  register: (data: RegisterData) => api<Session>("auth/register", { method: "POST", json: data }),
  logout: () => api<null>("auth/logout", { method: "POST" }),
};
