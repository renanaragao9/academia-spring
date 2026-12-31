"use client";

import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { appStudentChatThread } from "@/features/AppStudent/services/appStudentService";
import { companyLogoPath } from "@/features/AppStudent/utils/appStudentPaths";
import { ChatThread } from "@/features/chat/components/ChatThread";

export function ChatScreen() {
  const { company, today } = useAppStudent();

  return (
    <div className="flex h-[calc(100dvh-11.25rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] min-h-80 flex-col overflow-hidden rounded-xl border bg-card">
      <h1 className="sr-only">Chat com a academia</h1>
      <ChatThread api={appStudentChatThread} peer={{ name: company.name, imagePath: companyLogoPath(company.photoVersion) }} today={today} emptyDescription="Tire dúvidas sobre treino, horários ou planos. Só você e a equipe veem esta conversa." />
    </div>
  );
}
