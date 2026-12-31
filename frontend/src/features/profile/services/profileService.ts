import type { Profile } from "@/features/profile/types/profileTypes";
import { api } from "@/lib/api/client";

export const profileService = {
  update: (payload: { name: string; phone: string | null }) => api<Profile>("auth/profile", { method: "PUT", json: payload }),
  uploadPhoto: (file: File) => {
    const body = new FormData();
    body.set("file", file);
    return api<Profile>("auth/profile/photo", { method: "PUT", body });
  },
  removePhoto: () => api<Profile>("auth/profile/photo", { method: "DELETE" }),
  changePassword: (payload: { currentPassword: string; newPassword: string }) => api<null>("auth/password", { method: "PUT", json: payload }),
};
