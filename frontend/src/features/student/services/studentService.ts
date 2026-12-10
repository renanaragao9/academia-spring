import type { Student, StudentPayload } from "@/features/student/types/studentTypes";
import { api } from "@/lib/api/client";

export const studentService = {
  store: (payload: StudentPayload) => api<Student>("students", { method: "POST", json: payload }),
  update: (id: number, payload: StudentPayload) => api<Student>(`students/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`students/${id}`, { method: "DELETE" }),
};
