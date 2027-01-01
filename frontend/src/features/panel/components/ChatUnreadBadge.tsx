"use client";

import { useChat } from "@/features/chat/components/ChatProvider";
import { badgeLabel } from "@/features/chat/utils/chat";

export function ChatUnreadBadge() {
  const { unread } = useChat();
  if (unread === 0) return null;

  return (
    <span className="absolute top-2 right-2 min-w-5 rounded-full bg-destructive px-1.5 text-center text-xs leading-5 font-bold text-white tabular-nums">
      {badgeLabel(unread)}
      <span className="sr-only"> mensagens não lidas</span>
    </span>
  );
}
