"use client";

import { useMemo } from "react";

import { ChatThread, type ChatThreadProps } from "@/features/chat/components/ChatThread";
import { panelChatThread } from "@/features/chat/services/chatApi";
import type { ChatPerson } from "@/features/chat/types/chatTypes";

export interface ChatPermissions {
  canSend: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

type StudentThreadProps = { student: ChatPerson; permissions: ChatPermissions } & Pick<ChatThreadProps, "today" | "isCompact" | "actions" | "onBack" | "onForward">;

export function StudentThread({ student, permissions, ...props }: StudentThreadProps) {
  const { id, name, imagePath } = student;
  const api = useMemo(() => panelChatThread(id), [id]);

  return <ChatThread api={api} studentId={id} peer={{ name, imagePath, href: `/app/alunos/${id}` }} emptyDescription="Envie a primeira mensagem para este aluno." {...permissions} {...props} />;
}
