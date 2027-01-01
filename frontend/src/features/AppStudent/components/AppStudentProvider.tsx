"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useEffect, type ReactNode } from "react";

import { appStudentChatConnection } from "@/features/AppStudent/services/appStudentService";
import type { AppStudent } from "@/features/AppStudent/types/appStudentTypes";
import { ChatProvider, type ChatNotice } from "@/features/chat/components/ChatProvider";

const describeChat = async (): Promise<ChatNotice> => ({ title: "Nova mensagem", description: "A academia escreveu para você.", href: "/aluno/chat" });

const STALE_MS = 5 * 60 * 1000;

interface AppStudentContextValue extends AppStudent {
  today: string;
}

const AppStudentContext = createContext<AppStudentContextValue | null>(null);

export function useAppStudent(): AppStudentContextValue {
  const value = use(AppStudentContext);
  if (!value) throw new Error("useAppStudent precisa do AppStudentProvider.");

  return value;
}

export function AppStudentProvider({ data, today, children }: { data: AppStudent; today: string; children: ReactNode }) {
  const router = useRouter();

  useEffect(() => {
    let hiddenAt: number | null = null;

    function handleVisibility(): void {
      if (document.visibilityState === "hidden") {
        hiddenAt = Date.now();
        return;
      }
      if (hiddenAt !== null && Date.now() - hiddenAt > STALE_MS) router.refresh();
      hiddenAt = null;
    }

    document.addEventListener("visibilitychange", handleVisibility);

    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [router]);

  return (
    <AppStudentContext value={{ ...data, today }}>
      <ChatProvider api={appStudentChatConnection} side="student" describe={describeChat}>{children}</ChatProvider>
    </AppStudentContext>
  );
}
