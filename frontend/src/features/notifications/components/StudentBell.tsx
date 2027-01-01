"use client";

import { useChat } from "@/features/chat/components/ChatProvider";
import { NotificationBell } from "@/features/notifications/components/NotificationBell";
import { appStudentNotificationsApi } from "@/features/notifications/services/notificationsApi";

export function StudentBell() {
  const { unread } = useChat();

  return <NotificationBell api={appStudentNotificationsApi} chat={{ unread, href: "/aluno/chat", description: "Mensagem da academia" }} allHref="/aluno/notificacoes" className="size-11" iconClassName="size-6" />;
}
