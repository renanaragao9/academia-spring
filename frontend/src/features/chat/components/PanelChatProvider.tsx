"use client";

import type { ReactNode } from "react";

import { ChatProvider, type ChatNotice } from "@/features/chat/components/ChatProvider";
import { listConversations, panelChatConnection } from "@/features/chat/services/chatApi";

async function describe(studentId: number): Promise<ChatNotice> {
  const conversation = (await listConversations()).find((item) => item.studentId === studentId);

  return { title: conversation ? `Nova mensagem de ${conversation.name}` : "Nova mensagem no chat", href: `/app/chat?aluno=${studentId}` };
}

export function PanelChatProvider({ isEnabled, children }: { isEnabled: boolean; children: ReactNode }) {
  return (
    <ChatProvider api={panelChatConnection} side="staff" describe={describe} isEnabled={isEnabled}>
      {children}
    </ChatProvider>
  );
}
