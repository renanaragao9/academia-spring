"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";

import { ThemeToggle } from "@/components/ThemeToggle";
import { Hint } from "@/components/ui/tooltip";
import { AppStudentMenu } from "@/features/AppStudent/components/AppStudentMenu";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { useContentWidth } from "@/features/AppStudent/utils/useContentWidth";
import { useChat } from "@/features/chat/components/ChatProvider";
import { StudentBell } from "@/features/notifications/components/StudentBell";
import { badgeLabel } from "@/features/chat/utils/chat";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { cn } from "@/lib/utils";

export function AppStudentHeader() {
  const { student } = useAppStudent();
  const { unread } = useChat();
  const width = useContentWidth();

  return (
    <header className="sticky top-0 z-20 border-b bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className={cn("mx-auto flex h-16 w-full items-center gap-1 px-2", width)}>
        <AppStudentMenu />
        <span className="flex-1" />
        <Hint label="Chat com a academia">
          <Link href="/aluno/chat" aria-label={unread > 0 ? `Chat com a academia, ${unread} não lidas` : "Chat com a academia"} className="relative flex size-11 items-center justify-center rounded-full outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
            <MessageCircle className="size-6" aria-hidden="true" />
            {unread > 0 && <span className="absolute top-0 right-0 min-w-5 rounded-full bg-brand px-1 text-center text-xs leading-5 font-bold text-brand-foreground tabular-nums">{badgeLabel(unread)}</span>}
          </Link>
        </Hint>
        <StudentBell />
        <ThemeToggle className="size-11 text-foreground" iconClassName="size-6 text-foreground" />
        <Link href="/aluno/perfil" aria-label="Meu perfil" className="flex size-11 shrink-0 items-center justify-center rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <UserAvatar name={student.profile.name} imagePath={student.profile.imagePath} className="size-9 ring-2 ring-brand" />
        </Link>
      </div>
    </header>
  );
}
