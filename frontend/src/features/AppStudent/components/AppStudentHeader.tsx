"use client";

import { MessageCircle } from "lucide-react";
import Link from "next/link";

import { ThemeToggle } from "@/components/ThemeToggle";
import { Hint } from "@/components/ui/tooltip";
import { AppStudentMenu } from "@/features/AppStudent/components/AppStudentMenu";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { APP_STUDENT_HOME, companyLogoPath } from "@/features/AppStudent/utils/appStudentPaths";
import { useContentWidth } from "@/features/AppStudent/utils/useContentWidth";
import { useChat } from "@/features/chat/components/ChatProvider";
import { badgeLabel } from "@/features/chat/utils/chat";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { cn } from "@/lib/utils";

export function AppStudentHeader() {
  const { company } = useAppStudent();
  const { unread } = useChat();
  const width = useContentWidth();

  return (
    <header className="sticky top-0 z-20 border-b bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className={cn("mx-auto flex h-16 w-full items-center gap-3 px-4", width)}>
        <AppStudentMenu />
        <Link href={APP_STUDENT_HOME} className="flex min-w-0 flex-1 items-center gap-3">
          <UserAvatar name={company.name} imagePath={companyLogoPath(company.photoVersion)} className="size-10" />
          <span className="truncate font-bold">{company.name}</span>
        </Link>
        <Hint label="Chat com a academia">
          <Link href="/aluno/chat" aria-label={unread > 0 ? `Chat com a academia, ${unread} não lidas` : "Chat com a academia"} className="relative flex size-11 items-center justify-center rounded-full outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
            <MessageCircle className="size-6" aria-hidden="true" />
            {unread > 0 && <span className="absolute top-0 right-0 min-w-5 rounded-full bg-brand px-1 text-center text-xs leading-5 font-bold text-brand-foreground tabular-nums">{badgeLabel(unread)}</span>}
          </Link>
        </Hint>
        <ThemeToggle />
      </div>
    </header>
  );
}
