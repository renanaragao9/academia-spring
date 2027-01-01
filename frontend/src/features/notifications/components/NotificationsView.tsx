"use client";

import { Bell, BellRing, CheckCheck, List } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadMore } from "@/features/notifications/components/LoadMore";
import { NoticeList, type ChatAlert } from "@/features/notifications/components/NoticeList";
import { useNotifications } from "@/features/notifications/hooks/useNotifications";
import type { NotificationsApi } from "@/features/notifications/services/notificationsApi";
import { cn } from "@/lib/utils";

interface NotificationsViewProps {
  api: NotificationsApi;
  chat: ChatAlert;
}

export function NotificationsView({ api, chat }: NotificationsViewProps) {
  const unread = useNotifications(api, true);
  const all = useNotifications(api);
  const [current, setCurrent] = useState("nao-lidas");
  const chatCount = chat.unread > 0 ? 1 : 0;
  const tabs = [
    { value: "nao-lidas", label: "Não lidas", icon: BellRing, list: unread, count: unread.unread + chatCount, empty: "Você já leu tudo." },
    { value: "todas", label: "Todas", icon: List, list: all, count: all.total + chatCount, empty: "Nenhuma notificação por aqui." },
  ];

  function change(value: string): void {
    setCurrent(value);
    tabs.find((tab) => tab.value === value)?.list.reload();
  }

  return (
    <Tabs value={current} onValueChange={change} className="gap-4" data-tour="notifications-list">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <TabsList className="w-full gap-1 rounded-xl border bg-card p-1 group-data-horizontal/tabs:h-12 sm:w-96">
          {tabs.map((tab) => {
            const isCurrent = tab.value === current;

            return (
              <TabsTrigger key={tab.value} value={tab.value} className={cn("h-full cursor-pointer gap-2 rounded-lg font-semibold", isCurrent && "bg-brand text-brand-foreground hover:text-brand-foreground data-active:bg-brand data-active:text-brand-foreground dark:text-brand-foreground dark:hover:text-brand-foreground dark:data-active:border-transparent dark:data-active:bg-brand dark:data-active:text-brand-foreground")}>
                <tab.icon aria-hidden="true" />
                {tab.label}
                <span className={cn("min-w-6 rounded-full px-1.5 text-xs leading-5 font-bold tabular-nums", isCurrent ? "bg-brand-foreground text-brand" : "bg-muted text-foreground")}>{tab.count}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>
        <Button type="button" variant="outline" className="h-11 w-full sm:w-auto" disabled={unread.unread === 0} onClick={() => unread.read(null)}>
          <CheckCheck /> Marcar todas como lidas
        </Button>
      </div>
      {tabs.map(({ value, list, empty }) => (
        <TabsContent key={value} value={value}>
          {list.items.length === 0 && chatCount === 0 && !list.isLoading && !list.hasMore && !list.hasFailed ? (
            <EmptyState icon={Bell} title={empty} />
          ) : (
            <div className="overflow-hidden rounded-xl border bg-card">
              <NoticeList items={list.items} chat={chat} onOpen={list.read} onRead={list.read} />
            </div>
          )}
          {(list.isLoading || list.hasMore || list.hasFailed) && <LoadMore hasFailed={list.hasFailed} onReach={list.items.length === 0 ? list.reload : list.loadMore} />}
        </TabsContent>
      ))}
    </Tabs>
  );
}
