"use client";

import { Bell } from "lucide-react";

import { ScreenTitle } from "@/features/AppStudent/components/ScreenTitle";
import { useChat } from "@/features/chat/components/ChatProvider";
import { NotificationsView } from "@/features/notifications/components/NotificationsView";
import { appStudentNotificationsApi } from "@/features/notifications/services/notificationsApi";

export function StudentNotifications() {
  const { unread } = useChat();

  return (
    <div className="flex flex-col gap-5">
      <ScreenTitle icon={Bell} title="Notificações" subtitle="Avisos sobre sua conta, treino e a academia." />
      <NotificationsView api={appStudentNotificationsApi} chat={{ unread, href: "/aluno/chat", description: "Mensagem da academia" }} />
    </div>
  );
}
