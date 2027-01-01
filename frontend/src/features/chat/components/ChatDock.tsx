"use client";

import { Maximize2, MessageCircle, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type PointerEvent } from "react";

import { Button } from "@/components/ui/button";
import { Hint } from "@/components/ui/tooltip";
import { useChat } from "@/features/chat/components/ChatProvider";
import { ConversationList } from "@/features/chat/components/ConversationList";
import { StudentThread, type ChatPermissions } from "@/features/chat/components/StudentThread";
import { useConversations } from "@/features/chat/hooks/useConversations";
import { badgeLabel } from "@/features/chat/utils/chat";
import { cn } from "@/lib/utils";

const PAGE = "/app/chat";
const SIZE = 56;
const MARGIN = 16;
const DRAG_PX = 6;

interface ChatDockProps {
  today: string;
  permissions: ChatPermissions;
}

function DockWindow({ today, permissions, onClose }: ChatDockProps & { onClose: () => void }) {
  const router = useRouter();
  const { conversations, reload } = useConversations();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const conversation = conversations?.find(({ studentId }) => studentId === selectedId);
  const controls = (
    <>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="rounded-full"
        title="Abrir no chat"
        aria-label="Abrir no chat"
        onClick={() => {
          onClose();
          router.push(conversation ? `${PAGE}?aluno=${conversation.studentId}` : PAGE);
        }}
      >
        <Maximize2 />
      </Button>
      <Button type="button" size="icon" variant="ghost" className="rounded-full" title="Fechar" aria-label="Fechar chat" onClick={onClose}>
        <X />
      </Button>
    </>
  );

  return (
    <section aria-label="Chat com alunos" className="fixed right-4 bottom-4 z-30 flex h-[min(38rem,calc(100dvh-6rem))] w-100 flex-col overflow-hidden rounded-xl border bg-card shadow-2xl">
      {conversation ? (
        <StudentThread
          key={conversation.studentId}
          student={{ id: conversation.studentId, name: conversation.name, imagePath: conversation.imagePath }}
          today={today}
          permissions={{ ...permissions, canSend: permissions.canSend && conversation.active }}
          isCompact
          actions={controls}
          onBack={() => setSelectedId(null)}
        />
      ) : (
        <>
          <div className="flex h-15 shrink-0 items-center gap-1 border-b pr-2 pl-4">
            <h2 className="flex-1 text-lg font-extrabold">Chat</h2>
            {controls}
          </div>
          <ConversationList conversations={conversations} selectedId={null} today={today} canUpdate={permissions.canUpdate} onSelect={setSelectedId} onChanged={reload} />
        </>
      )}
    </section>
  );
}

export function ChatDockSpace() {
  return usePathname().startsWith(PAGE) ? null : <div aria-hidden="true" className="h-12 shrink-0" />;
}

export function ChatDock({ today, permissions }: ChatDockProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { unread } = useChat();
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<{ right: number; bottom: number } | null>(null);
  const dragRef = useRef<{ x: number; y: number; right: number; bottom: number; hasMoved: boolean } | null>(null);

  if (pathname.startsWith(PAGE)) return null;
  if (isOpen) return <DockWindow today={today} permissions={permissions} onClose={() => setIsOpen(false)} />;

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>): void {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, right: position?.right ?? MARGIN, bottom: position?.bottom ?? MARGIN, hasMoved: false };
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>): void {
    const drag = dragRef.current;
    if (!drag) return;
    const deltaX = event.clientX - drag.x;
    const deltaY = event.clientY - drag.y;
    if (!drag.hasMoved && Math.hypot(deltaX, deltaY) < DRAG_PX) return;
    drag.hasMoved = true;
    const clamp = (value: number, limit: number) => Math.min(Math.max(8, value), limit - SIZE - 8);
    setPosition({ right: clamp(drag.right - deltaX, window.innerWidth), bottom: clamp(drag.bottom - deltaY, window.innerHeight) });
  }

  function open(): void {
    const hasMoved = dragRef.current?.hasMoved ?? false;
    dragRef.current = null;
    if (hasMoved) return;
    if (window.matchMedia("(min-width: 1024px)").matches) setIsOpen(true);
    else router.push(PAGE);
  }

  return (
    <Hint label="Chat (arraste para mover)">
      <button
        type="button"
        data-tour="app-chat"
        aria-label={unread > 0 ? `Abrir chat, ${unread} não lidas` : "Abrir chat"}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerCancel={() => {
          dragRef.current = null;
        }}
        onClick={open}
        style={{ right: position?.right ?? MARGIN, bottom: position?.bottom ?? MARGIN, width: SIZE, height: SIZE }}
        className={cn("fixed z-30 grid cursor-pointer touch-none place-items-center rounded-full bg-brand text-brand-foreground shadow-lg outline-none select-none hover:opacity-90 focus-visible:ring-3 focus-visible:ring-ring/50")}
      >
        <MessageCircle className="size-7" aria-hidden="true" />
        {unread > 0 && <span className="absolute -top-1 -right-1 min-w-6 rounded-full border-2 border-background bg-destructive px-1 text-center text-xs leading-5 font-bold text-white tabular-nums">{badgeLabel(unread)}</span>}
      </button>
    </Hint>
  );
}
