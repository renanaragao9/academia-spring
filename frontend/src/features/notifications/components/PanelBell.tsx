"use client";

import { useChat } from "@/features/chat/components/ChatProvider";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { panelNotificationsApi } from "@/features/notifications/services/notificationsApi";

export function PanelBell() {
  const { unread } = useChat();

  return <NotificationBell api={panelNotificationsApi} chat={{ unread, href: "/app/chat", description: "Conversas com alunos" }} allHref="/app/notificacoes" />;
}
