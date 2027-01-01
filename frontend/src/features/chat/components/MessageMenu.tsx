"use client";

import { ChevronDown, Copy, Forward, Pencil, Pin, PinOff, Plus, Reply, Trash2, type LucideIcon } from "lucide-react";
import { useRef } from "react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Hint } from "@/components/ui/tooltip";
import { QUICK_REACTIONS } from "@/features/chat/constants/chatConstants";
import type { ChatMessage } from "@/features/chat/types/chatTypes";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

export interface MessageActions {
  onReply?: () => void;
  onReact?: (emoji: string | null) => void;
  onPin?: () => void;
  onForward?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
}

interface MessageMenuProps extends MessageActions {
  message: ChatMessage;
  isPinned: boolean;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  onMoreReactions: () => void;
}

interface Action {
  label: string;
  icon: LucideIcon;
  run: () => void;
  isDestructive?: boolean;
}

export function MessageMenu({ message, isPinned, isOpen, onOpenChange, onMoreReactions, onReply, onReact, onPin, onForward, onEdit, onDelete }: MessageMenuProps) {
  const afterCloseRef = useRef<(() => void) | null>(null);

  function copy(): void {
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(message.content))
      .then(
        () => toast.success("Mensagem copiada."),
        () => toast.error("Não foi possível copiar."),
      );
  }

  const actions: Action[] = [
    ...(onReply ? [{ label: "Responder", icon: Reply, run: onReply }] : []),
    ...(message.content ? [{ label: "Copiar", icon: Copy, run: copy }] : []),
    ...(onForward ? [{ label: "Encaminhar", icon: Forward, run: onForward }] : []),
    ...(onPin ? [{ label: isPinned ? "Desafixar" : "Fixar", icon: isPinned ? PinOff : Pin, run: onPin }] : []),
    ...(onEdit ? [{ label: "Editar", icon: Pencil, run: onEdit }] : []),
    ...(onDelete ? [{ label: "Apagar", icon: Trash2, run: onDelete, isDestructive: true }] : []),
  ];

  if (actions.length === 0 && !onReact) return null;

  return (
    <DropdownMenu open={isOpen} onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <Hint label="Opções da mensagem">
          <button type="button" aria-label="Opções da mensagem" className="absolute top-1 right-1 z-10 grid size-7 cursor-pointer place-items-center rounded-full bg-black/50 text-white opacity-0 outline-none group-hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:opacity-100">
            <ChevronDown className="size-4" />
          </button>
        </Hint>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={message.mine ? "end" : "start"}
        className="flex w-auto min-w-52 flex-col gap-1.5 overflow-visible bg-transparent p-0 shadow-none ring-0"
        onCloseAutoFocus={(event) => {
          const run = afterCloseRef.current;
          if (!run) return;
          afterCloseRef.current = null;
          event.preventDefault();
          run();
        }}
      >
        {onReact && (
          <div className="flex w-fit items-center rounded-full border bg-popover px-1.5 py-1 shadow-lg">
            {QUICK_REACTIONS.map((emoji) => (
              <DropdownMenuItem key={emoji} aria-label={`Reagir com ${emoji}`} onSelect={() => onReact(emoji === message.myReaction ? null : emoji)} className={cn("size-10 cursor-pointer justify-center rounded-full p-0 text-2xl transition-transform hover:scale-125 motion-reduce:transition-none", emoji === message.myReaction && "bg-brand/20")}>
                {emoji}
              </DropdownMenuItem>
            ))}
            <DropdownMenuItem
              aria-label="Mais reações"
              onSelect={() => {
                afterCloseRef.current = onMoreReactions;
              }}
              className="size-9 cursor-pointer justify-center rounded-full bg-muted p-0"
            >
              <Plus className="size-4" />
            </DropdownMenuItem>
          </div>
        )}
        {actions.length > 0 && (
          <div className="w-52 rounded-2xl border bg-popover p-1.5 shadow-lg">
            {actions.map(({ label, icon: Icon, run, isDestructive }) => (
              <DropdownMenuItem
                key={label}
                variant={isDestructive ? "destructive" : "default"}
                onSelect={() => {
                  afterCloseRef.current = run;
                }}
                className="cursor-pointer gap-3 rounded-lg px-3 py-2.5"
              >
                <Icon className="size-5" />
                {label}
              </DropdownMenuItem>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
