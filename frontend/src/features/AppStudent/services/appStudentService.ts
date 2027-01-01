import type { AppStudentLoginResult } from "@/features/AppStudent/types/appStudentTypes";
import { APP_STUDENT_BFF } from "@/features/AppStudent/utils/appStudentPaths";
import { createChatConnection, createChatThread } from "@/features/chat/services/chatApi";
import { createCommunityApi } from "@/features/community/services/communityApi";
import { buildInit, unwrap, type ApiRequestInit } from "@/lib/api/request";

export const appStudentApi = async <T>(path: string, init: ApiRequestInit = {}) => unwrap<T>(await fetch(`${APP_STUDENT_BFF}/${path}`, { ...buildInit(init), credentials: "same-origin" }));

export const appStudentCommunityApi = createCommunityApi(appStudentApi);

export const appStudentChatConnection = createChatConnection(appStudentApi);

export const appStudentChatThread = createChatThread(appStudentApi, "chat");

export const appStudentService = {
  login: (email: string, password: string, companyId?: number) => appStudentApi<AppStudentLoginResult>("login", { method: "POST", json: { email, password, companyId } }),
  logout: () => appStudentApi<null>("logout", { method: "POST" }),
  changePassword: (passwords: { currentPassword: string; newPassword: string }) => appStudentApi<null>("password", { method: "PUT", json: passwords }),
  uploadPhoto: (file: File) => {
    const body = new FormData();
    body.append("file", file);

    return appStudentApi<null>("photo", { method: "PUT", body });
  },
  checkIn: () => appStudentApi<null>("check-in", { method: "POST" }),
  removePhoto: () => appStudentApi<null>("photo", { method: "DELETE" }),
};
