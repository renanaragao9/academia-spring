"use client";

import { Archive, BellOff, Check, CheckCheck, ChevronLeft, MessagesSquare, Pin, Search } from "lucide-react";
import { useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useChat } from "@/features/chat/components/ChatProvider";
import { ConversationMenu } from "@/features/chat/components/ConversationMenu";
import { draftKey, mutedKey, useStoredText } from "@/features/chat/hooks/useStoredText";
import { useToday } from "@/features/chat/hooks/useToday";
import type { ChatConversation } from "@/features/chat/types/chatTypes";
import { badgeLabel, previewText } from "@/features/chat/utils/chat";
import { dayLabel } from "@/features/community/utils/community";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { normalize } from "@/lib/search";
import { cn } from "@/lib/utils";

interface ConversationListProps {
  conversations: ChatConversation[] | null;
  selectedId: number | null;
  today: string;
  canUpdate: boolean;
  onSelect: (studentId: number | null) => void;
  onChanged: () => void;
}

const lastPreview = ({ lastMessage, lastKind, lastDeleted }: ChatConversation) => previewText({ content: lastMessage, kind: lastKind, deleted: lastDeleted });

function ConversationRow({ conversation, isSelected, today, canUpdate, onSelect, onChanged }: Omit<ConversationListProps, "conversations" | "selectedId"> & { conversation: ChatConversation; isSelected: boolean }) {
  const { online, typing } = useChat();
  const [draft] = useStoredText("sessionStorage", draftKey(String(conversation.studentId)));
  const [muted] = useStoredText("localStorage", mutedKey(conversation.studentId));
  const { studentId, unread, lastMine, lastRead, lastDeleted } = conversation;
  const day = conversation.lastAt.slice(0, 10);
  const Status = lastRead ? CheckCheck : Check;

  return (
    <li className="group relative">
      <button type="button" aria-current={isSelected} onClick={() => onSelect(studentId)} className={cn("flex w-full cursor-pointer items-center gap-3 rounded-xl border border-l-4 border-transparent py-2.5 pr-11 pl-2.5 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50", isSelected && "border-brand/25 border-l-brand bg-brand/10")}>
        <span className="relative">
          <UserAvatar name={conversation.name} imagePath={conversation.imagePath} className="size-11" />
          {online.has(studentId) && <span role="img" aria-label="Online" className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-card bg-green-600" />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-center gap-1">
            <span className="truncate font-bold">{conversation.name}</span>
            {conversation.pinned && <Pin className="size-3.5 shrink-0 text-muted-foreground" aria-label="Fixada" />}
            {muted && <BellOff className="size-3.5 shrink-0 text-muted-foreground" aria-label="Silenciada" />}
          </span>
          <span className={cn("flex items-center gap-1 text-sm", unread > 0 ? "font-semibold" : "text-muted-foreground")}>
            {typing.has(studentId) ? (
              <span className="truncate font-semibold text-foreground">digitando...</span>
            ) : draft && !isSelected ? (
              <span className="truncate">
                <span className="font-bold text-destructive">Rascunho: </span>
                {previewText({ content: draft, kind: null, deleted: false })}
              </span>
            ) : (
              <>
                {lastMine && !lastDeleted && <Status className={cn("size-4 shrink-0", lastRead && "text-sky-600 dark:text-sky-400")} aria-label={lastRead ? "Lida" : "Enviada"} />}
                <span className="truncate">{lastPreview(conversation)}</span>
              </>
            )}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1 self-stretch py-0.5">
          <span className={cn("text-xs tabular-nums", unread > 0 ? "font-bold" : "text-muted-foreground")}>{day === today ? conversation.lastAt.slice(11, 16) : dayLabel(day, today)}</span>
          {unread > 0 && (
            <span aria-label={`${unread} não lidas`} className={cn("min-w-5 rounded-full px-1.5 text-center text-xs leading-5 font-bold tabular-nums", muted ? "bg-muted text-foreground" : "bg-brand text-brand-foreground")}>
              {badgeLabel(unread)}
            </span>
          )}
        </span>
      </button>
      <ConversationMenu conversation={conversation} canUpdate={canUpdate} onChanged={onChanged} onLeave={() => isSelected && onSelect(null)} />
    </li>
  );
}

export function ConversationList({ conversations, selectedId, today: initialToday, canUpdate, onSelect, onChanged }: ConversationListProps) {
  const today = useToday(initialToday);
  const [text, setText] = useState("");
  const [isUnreadOnly, setIsUnreadOnly] = useState(false);
  const [showsArchived, setShowsArchived] = useState(false);

  if (!conversations) {
    return (
      <div className="flex flex-col gap-2 p-3">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }
  if (conversations.length === 0) return <EmptyState icon={MessagesSquare} title="Nenhuma conversa ainda" description="Quando um aluno escrever, a conversa aparece aqui." className="px-4" />;

  const archivedCount = conversations.filter(({ archived }) => archived).length;
  const isArchive = showsArchived && archivedCount > 0;
  const inView = conversations.filter(({ archived }) => archived === isArchive);
  const unreadCount = inView.filter(({ unread }) => unread > 0).length;
  const term = normalize(text.trim());
  const visible = inView.filter((conversation) => (!isUnreadOnly || conversation.unread > 0 || conversation.studentId === selectedId) && normalize(`${conversation.name} ${lastPreview(conversation)}`).includes(term));
  const tabs = [
    { label: "Todas", isActive: !isUnreadOnly, value: false },
    { label: `Não lidas (${unreadCount})`, isActive: isUnreadOnly, value: true },
  ];

  return (
    <>
      <div className="flex shrink-0 flex-col gap-2 p-3 pb-1">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder="Buscar conversa" aria-label="Buscar conversa" className="rounded-full pl-10" />
        </div>
        <div className="flex flex-wrap gap-2">
          {tabs.map(({ label, isActive, value }) => (
            <button key={label} type="button" aria-pressed={isActive} onClick={() => setIsUnreadOnly(value)} className={cn("min-h-9 cursor-pointer rounded-full border px-4 text-sm font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50", isActive ? "border-brand bg-brand text-brand-foreground" : "text-muted-foreground hover:bg-muted")}>
              {label}
            </button>
          ))}
        </div>
        {archivedCount > 0 && (
          <button type="button" onClick={() => setShowsArchived(!isArchive)} className="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg px-2 text-left text-sm font-bold text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
            {isArchive ? <ChevronLeft className="size-4" /> : <Archive className="size-4" />}
            {isArchive ? "Voltar às conversas" : `Arquivadas (${archivedCount})`}
          </button>
        )}
      </div>
      <ul className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto p-2">
        {visible.length === 0 && <li className="p-6 text-center text-sm text-muted-foreground">Nenhuma conversa encontrada.</li>}
        {visible.map((conversation) => (
          <ConversationRow key={conversation.studentId} conversation={conversation} isSelected={conversation.studentId === selectedId} today={today} canUpdate={canUpdate} onSelect={onSelect} onChanged={onChanged} />
        ))}
      </ul>
    </>
  );
}
