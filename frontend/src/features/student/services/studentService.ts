import type { CheckIn, Student, StudentPayload } from "@/features/student/types/studentTypes";
import { api } from "@/lib/api/client";

export const studentService = {
  store: (payload: StudentPayload) => api<Student>("students", { method: "POST", json: payload }),
  update: (id: number, payload: StudentPayload) => api<Student>(`students/${id}`, { method: "PUT", json: payload }),
  resetPassword: (id: number) => api<null>(`students/${id}/password`, { method: "PUT" }),
  uploadPhoto: (id: number, file: File) => {
    const body = new FormData();
    body.set("file", file);
    return api<Student>(`students/${id}/photo`, { method: "PUT", body });
  },
  nextCode: () => api<{ code: string }>("students/next-code"),
  removePhoto: (id: number) => api<Student>(`students/${id}/photo`, { method: "DELETE" }),
  health: (id: number) => api<{ restrictions: string | null }>(`students/${id}/health`),
  saveHealth: (id: number, restrictions: string) => api<{ restrictions: string | null }>(`students/${id}/health`, { method: "PUT", json: { restrictions } }),
  checkIn: (studentId: number) => api<CheckIn>("check-ins", { method: "POST", json: { studentId } }),
  undoCheckIn: (id: number) => api<void>(`check-ins/${id}`, { method: "DELETE" }),
  remove: (id: number) => api<null>(`students/${id}`, { method: "DELETE" }),
};
