"use client";

import { Archive, ArchiveRestore, Bell, BellOff, MailOpen, MoreVertical, Pin, PinOff } from "lucide-react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Hint } from "@/components/ui/tooltip";
import { mutedKey, useStoredText } from "@/features/chat/hooks/useStoredText";
import { updateConversation } from "@/features/chat/services/chatApi";
import type { ChatConversation } from "@/features/chat/types/chatTypes";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";

interface ConversationMenuProps {
  conversation: ChatConversation;
  canUpdate: boolean;
  onChanged: () => void;
  onLeave: () => void;
}

export function ConversationMenu({ conversation, canUpdate, onChanged, onLeave }: ConversationMenuProps) {
  const { studentId, name, pinned, archived, unread } = conversation;
  const [muted, setMuted] = useStoredText("localStorage", mutedKey(studentId));

  function update(state: Parameters<typeof updateConversation>[1], leaves = false): void {
    if (leaves) onLeave();
    updateConversation(studentId, state).then(onChanged, (caught) => toast.error(caught instanceof ApiError ? caught.message : "Não foi possível mudar a conversa."));
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Hint label={`Opções da conversa com ${name}`}>
          <button type="button" aria-label={`Opções da conversa com ${name}`} className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 cursor-pointer place-items-center rounded-full border bg-card text-muted-foreground opacity-0 outline-none group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:opacity-100 pointer-coarse:opacity-100">
            <MoreVertical className="size-4" />
          </button>
        </Hint>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {canUpdate && !archived && (
          <DropdownMenuItem onSelect={() => update({ pinned: !pinned })}>
            {pinned ? <PinOff /> : <Pin />} {pinned ? "Desafixar" : "Fixar no topo"}
          </DropdownMenuItem>
        )}
        {canUpdate && unread === 0 && (
          <DropdownMenuItem onSelect={() => update({ unread: true }, true)}>
            <MailOpen /> Marcar como não lida
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={() => setMuted(muted ? "" : "1")}>
          {muted ? <Bell /> : <BellOff />} {muted ? "Reativar avisos" : "Silenciar avisos"}
        </DropdownMenuItem>
        {canUpdate && (
          <DropdownMenuItem onSelect={() => update({ archived: !archived }, !archived)}>
            {archived ? <ArchiveRestore /> : <Archive />} {archived ? "Desarquivar" : "Arquivar"}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
