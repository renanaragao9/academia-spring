import { appStudentApi } from "@/features/AppStudent/services/appStudentService";
import type { NotificationPage } from "@/features/notifications/types/notificationTypes";
import { api } from "@/lib/api/client";
import type { ApiRequestInit } from "@/lib/api/request";

type Request = <T>(path: string, init?: ApiRequestInit) => Promise<T>;

function createNotificationsApi(request: Request) {
  return {
    list: (unreadOnly: boolean, before?: number) => request<NotificationPage>(`notifications?unread=${unreadOnly}${before === undefined ? "" : `&before=${before}`}`),
    read: (id: number) => request<null>(`notifications/${id}/read`, { method: "PUT" }),
    readAll: () => request<null>("notifications/read", { method: "PUT" }),
  };
}

export type NotificationsApi = ReturnType<typeof createNotificationsApi>;

export const panelNotificationsApi = createNotificationsApi(api);

export const appStudentNotificationsApi = createNotificationsApi(appStudentApi);
