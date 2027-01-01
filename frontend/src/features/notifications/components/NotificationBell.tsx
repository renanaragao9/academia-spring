"use client";

import { Bell, CheckCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { NoticeList, type ChatAlert } from "@/features/notifications/components/NoticeList";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import type { NotificationsApi } from "@/features/notifications/services/notificationsApi";
import { cn } from "@/lib/utils";

const PANEL_LIMIT = 10;

interface NotificationBellProps {
  api: NotificationsApi;
  chat: ChatAlert;
  allHref: string;
  className?: string;
  iconClassName?: string;
}

export function NotificationBell({ api, chat, allHref, className, iconClassName }: NotificationBellProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { items, unread, reload, read } = useNotifications(api);
  const badge = unread + (chat.unread > 0 ? 1 : 0);

  function change(open: boolean): void {
    setIsOpen(open);
    if (open) reload();
  }

  function openNotice(id: number): void {
    read(id);
    setIsOpen(false);
  }

  return (
    <Popover open={isOpen} onOpenChange={change}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className={cn("relative rounded-full", className)} aria-label={badge > 0 ? `Notificações, ${badge} não lidas` : "Notificações"} data-track="Abrir notificações">
          <Bell className={cn("size-5", iconClassName)} aria-hidden="true" />
          {badge > 0 && <span className="absolute top-0 right-0 min-w-5 rounded-full bg-brand px-1 text-center text-xs leading-5 font-bold text-brand-foreground tabular-nums">{badge > 99 ? "99+" : badge}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-88 max-w-[calc(100vw-1rem)] gap-0 overflow-hidden p-0">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2">
          <p className="font-bold">Notificações</p>
          <Button type="button" variant="ghost" size="sm" disabled={unread === 0} onClick={() => read(null)}>
            <CheckCheck /> Marcar todas como lidas
          </Button>
        </div>
        <div className="max-h-96 overflow-y-auto" onClick={(event) => (event.target as Element).closest("a") && setIsOpen(false)}>
          {items.length === 0 && chat.unread === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">Nenhuma notificação por aqui.</p>
          ) : (
            <NoticeList items={items.slice(0, PANEL_LIMIT)} chat={chat} onOpen={openNotice} />
          )}
        </div>
        <Link href={allHref} onClick={() => setIsOpen(false)} className="border-t py-2.5 text-center text-sm font-bold text-brand outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
          Ver todas
        </Link>
      </PopoverContent>
    </Popover>
  );
}
