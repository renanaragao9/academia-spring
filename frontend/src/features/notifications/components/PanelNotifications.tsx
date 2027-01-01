"use client";

import { useChat } from "@/features/chat/components/ChatProvider";
import { NotificationsView } from "@/features/notifications/components/NotificationsView";
import { panelNotificationsApi } from "@/features/notifications/services/notificationsApi";

export function PanelNotifications() {
  const { unread } = useChat();

  return <NotificationsView api={panelNotificationsApi} chat={{ unread, href: "/app/chat", description: "Conversas com alunos" }} />;
}
