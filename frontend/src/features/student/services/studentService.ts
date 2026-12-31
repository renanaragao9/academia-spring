import type { Student, StudentPayload } from "@/features/student/types/studentTypes";
import { api } from "@/lib/api/client";

export const studentService = {
  store: (payload: StudentPayload) => api<Student>("students", { method: "POST", json: payload }),
  update: (id: number, payload: StudentPayload) => api<Student>(`students/${id}`, { method: "PUT", json: payload }),
  uploadPhoto: (id: number, file: File) => {
    const body = new FormData();
    body.set("file", file);
    return api<Student>(`students/${id}/photo`, { method: "PUT", body });
  },
  nextCode: () => api<{ code: string }>("students/next-code"),
  removePhoto: (id: number) => api<Student>(`students/${id}/photo`, { method: "DELETE" }),
  remove: (id: number) => api<null>(`students/${id}`, { method: "DELETE" }),
};
