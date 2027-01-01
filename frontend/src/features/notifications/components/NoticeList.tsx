"use client";

import { CheckCheck } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { NoticeSummary } from "@/features/notifications/components/NoticeSummary";
import type { AppNotification } from "@/features/notifications/types/notificationTypes";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

export interface ChatAlert {
  unread: number;
  href: string;
  description: string;
}

interface NoticeListProps {
  items: AppNotification[];
  chat: ChatAlert;
  onOpen: (id: number) => void;
  onRead?: (id: number) => void;
}

const ROW = "flex min-w-0 flex-1 items-center gap-3 p-3 outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset";

export function NoticeList({ items, chat, onOpen, onRead }: NoticeListProps) {
  return (
    <ul className="divide-y">
      {chat.unread > 0 && (
        <li className="flex bg-muted/60">
          <Link href={chat.href} className={ROW}>
            <NoticeSummary kind="chat" title={plural(chat.unread, "mensagem não lida", "mensagens não lidas")} description={chat.description} isRead={false} />
          </Link>
        </li>
      )}
      {items.map((item) => (
        <li key={item.id} className={cn("flex items-center", !item.read && "bg-muted/60")}>
          <Link href={item.href} onClick={() => onOpen(item.id)} className={ROW}>
            <NoticeSummary kind={item.kind} title={item.title} description={item.description} isRead={item.read} />
          </Link>
          {onRead && !item.read && (
            <Button type="button" variant="ghost" size="icon" className="mr-2 shrink-0" aria-label={`Marcar como lida: ${item.title}`} onClick={() => onRead(item.id)}>
              <CheckCheck />
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
