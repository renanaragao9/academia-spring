import { Cake, ClipboardList, HeartPulse, Megaphone, MessageCircle, Receipt, type LucideIcon } from "lucide-react";

import type { NotificationKind } from "@/features/notifications/types/notificationTypes";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { cn } from "@/lib/utils";

const ICONS: Record<NotificationKind, LucideIcon> = { fee: Receipt, chat: MessageCircle, academy: Megaphone, sheet: ClipboardList, assessment: HeartPulse, birthday: Cake };

interface NoticeSummaryProps {
  kind: NotificationKind;
  title: string;
  description: string;
  isRead: boolean;
}

export function NoticeSummary({ kind, title, description, isRead }: NoticeSummaryProps) {
  return (
    <>
      <IconCircle icon={ICONS[kind]} className="size-9 [&_svg]:size-4" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm leading-tight font-semibold wrap-break-word">{title}</span>
        <span className="line-clamp-2 text-sm text-muted-foreground wrap-anywhere">{description}</span>
      </span>
      <span className={cn("size-2 shrink-0 rounded-full", isRead ? "bg-transparent" : "bg-brand")} aria-hidden="true" />
      {!isRead && <span className="sr-only">Não lida</span>}
    </>
  );
}
