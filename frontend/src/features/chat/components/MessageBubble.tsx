"use client";

import { Ban, Check, CheckCheck, Forward, Loader2, Reply } from "lucide-react";
import Image from "next/image";
import { useRef, useState, type TouchEvent } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Hint } from "@/components/ui/tooltip";
import { AttachmentView } from "@/features/chat/components/AttachmentView";
import { EmojiGrid } from "@/features/chat/components/EmojiGrid";
import { MessageMenu, type MessageActions } from "@/features/chat/components/MessageMenu";
import { RichText } from "@/features/chat/components/RichText";
import { MAX_MESSAGE } from "@/features/chat/constants/chatConstants";
import type { ChatMessage } from "@/features/chat/types/chatTypes";
import { previewText } from "@/features/chat/utils/chat";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { cn } from "@/lib/utils";

const LONG_PRESS_MS = 450;
const SWIPE_PX = 64;
const MOVE_PX = 10;

interface MessageBubbleProps extends Omit<MessageActions, "onEdit"> {
  message: ChatMessage;
  peer: { name: string; imagePath: string | null };
  isPinned: boolean;
  onImage: (url: string) => void;
  onJump: (id: number) => void;
  onSave?: (content: string) => Promise<boolean>;
}

function EditForm({ message, onSave, onClose }: { message: ChatMessage; onSave: (content: string) => Promise<boolean>; onClose: () => void }) {
  const [text, setText] = useState(message.content);
  const [isSaving, setIsSaving] = useState(false);
  const canSave = !isSaving && (text.trim() !== "" || message.attachments.length > 0);

  async function save(): Promise<void> {
    if (!canSave) return;
    if (text.trim() === message.content) {
      onClose();
      return;
    }
    setIsSaving(true);
    if (await onSave(text.trim())) onClose();
    else setIsSaving(false);
  }

  return (
    <div className="flex w-72 max-w-full flex-col gap-2">
      <Textarea autoFocus aria-label="Editar mensagem" maxLength={MAX_MESSAGE} value={text} disabled={isSaving} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => event.key === "Escape" && onClose()} className="field-sizing-content max-h-48 min-h-16 bg-background" />
      <div className="flex justify-end gap-2">
        <Button type="button" size="sm" variant="ghost" disabled={isSaving} onClick={onClose}>
          Cancelar
        </Button>
        <Button type="button" size="sm" disabled={!canSave} onClick={() => void save()}>
          {isSaving && <Loader2 className="animate-spin" />} Salvar
        </Button>
      </div>
    </div>
  );
}

function Quote({ message, peerName, onJump }: { message: ChatMessage; peerName: string; onJump: (id: number) => void }) {
  const { reply } = message;
  if (!reply) return null;

  return (
    <button type="button" onClick={() => onJump(reply.id)} className="flex w-full cursor-pointer flex-col rounded-lg border-l-4 border-brand bg-background/70 px-2.5 py-1.5 text-left text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <span className="truncate font-bold">{reply.mine ? (reply.userName ?? "Você") : peerName}</span>
      <span className="line-clamp-2 text-muted-foreground">{previewText(reply)}</span>
    </button>
  );
}

function Reactions({ message, onReact }: { message: ChatMessage; onReact?: (emoji: string | null) => void }) {
  const { myReaction, otherReaction, mine } = message;
  if (!myReaction && !otherReaction) return null;
  const isSame = myReaction === otherReaction;

  return (
    <div className={cn("relative -mt-2 flex gap-1", mine ? "justify-end pr-2" : "pl-2")}>
      {myReaction && (
        <Hint label="Tirar a reação">
          <button type="button" aria-label={`Tirar a reação ${myReaction}`} disabled={!onReact} onClick={() => onReact?.(null)} className="flex min-h-7 cursor-pointer items-center gap-1 rounded-full border border-brand/40 bg-card px-2 text-sm shadow-sm">
            {myReaction}
            {isSame && <span className="text-xs font-bold">2</span>}
          </button>
        </Hint>
      )}
      {otherReaction && !isSame && <span className="flex min-h-7 items-center rounded-full border bg-card px-2 text-sm shadow-sm">{otherReaction}</span>}
    </div>
  );
}

export function MessageBubble({ message, peer, isPinned, onImage, onJump, onSave, onReply, onReact, onPin, onForward, onDelete }: MessageBubbleProps) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef({ x: 0, y: 0, distance: 0, isSwipe: false, isDone: true, timer: 0 });
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPicking, setIsPicking] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSwiping, setIsSwiping] = useState(false);
  const isInteractive = !message.deleted && !isEditing;
  const isGifOnly = message.gifUrl !== null && !message.reply;

  function handleTouchStart(event: TouchEvent): void {
    window.clearTimeout(touchRef.current.timer);
    if (!isInteractive || event.touches.length !== 1) {
      touchRef.current.isDone = true;
      return;
    }
    const { clientX: x, clientY: y } = event.touches[0];
    const timer = window.setTimeout(() => {
      touchRef.current.isDone = true;
      navigator.vibrate?.(15);
      setIsMenuOpen(true);
    }, LONG_PRESS_MS);
    touchRef.current = { x, y, distance: 0, isSwipe: false, isDone: false, timer };
  }

  function handleTouchMove(event: TouchEvent): void {
    const touch = touchRef.current;
    if (touch.isDone) return;
    const deltaX = event.touches[0].clientX - touch.x;
    const deltaY = event.touches[0].clientY - touch.y;
    if (!touch.isSwipe) {
      if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < MOVE_PX) return;
      window.clearTimeout(touch.timer);
      if (!onReply || deltaX > 0 || Math.abs(deltaY) > Math.abs(deltaX)) {
        touch.isDone = true;
        return;
      }
      touch.isSwipe = true;
      setIsSwiping(true);
    }
    touch.distance = Math.max(-SWIPE_PX - 16, Math.min(0, deltaX));
    if (bubbleRef.current) bubbleRef.current.style.transform = `translateX(${touch.distance}px)`;
  }

  function handleTouchEnd(): void {
    const touch = touchRef.current;
    window.clearTimeout(touch.timer);
    if (bubbleRef.current) bubbleRef.current.style.transform = "";
    if (touch.isSwipe && touch.distance <= -SWIPE_PX) onReply?.();
    touchRef.current = { ...touch, isDone: true, isSwipe: false };
    setIsSwiping(false);
  }

  return (
    <li data-message={message.id} className={cn("group relative flex items-end gap-2 rounded-xl", message.mine ? "flex-row-reverse" : "flex-row")}>
      {!message.mine && <UserAvatar name={peer.name} imagePath={peer.imagePath} className="size-8 @max-md:hidden" />}
      {isSwiping && (
        <span className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 place-items-center rounded-full bg-brand text-brand-foreground" aria-hidden="true">
          <Reply className="size-4" />
        </span>
      )}
      <div ref={bubbleRef} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd} onTouchCancel={handleTouchEnd} onContextMenu={(event) => window.matchMedia("(pointer: coarse)").matches && event.preventDefault()} className="relative flex max-w-[85%] min-w-0 touch-pan-y flex-col transition-transform motion-reduce:transition-none @2xl:max-w-3/4 pointer-coarse:select-none">
        <div className={cn("flex flex-col gap-1.5 rounded-2xl border px-3.5 py-2 text-foreground shadow-xs", message.mine ? "rounded-br-sm border-brand/25 bg-brand/15" : "rounded-bl-sm bg-muted", isGifOnly && "p-1.5")}>
          {message.userName && <span className="px-0.5 text-xs font-bold">{message.userName}</span>}
          {message.deleted ? (
            <span className="flex items-center gap-1.5 text-muted-foreground italic">
              <Ban className="size-4" aria-hidden="true" /> Mensagem apagada
            </span>
          ) : (
            <>
              {message.forwarded && message.mine && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground italic">
                  <Forward className="size-3.5" aria-hidden="true" /> Encaminhada
                </span>
              )}
              <Quote message={message} peerName={peer.name} onJump={onJump} />
              {message.gifUrl && <Image src={message.gifUrl} alt="GIF" width={200} height={200} unoptimized className="h-auto max-h-64 w-56 max-w-full rounded-xl object-cover" />}
              {message.attachments.map((attachment) => (
                <AttachmentView key={attachment.id} attachment={attachment} onImage={onImage} />
              ))}
              {isEditing && onSave ? <EditForm message={message} onSave={onSave} onClose={() => setIsEditing(false)} /> : message.content && <RichText text={message.content} />}
            </>
          )}
          <span className="flex items-center gap-1 self-end px-0.5 text-xs text-muted-foreground tabular-nums">
            {message.edited && "editada · "}
            {message.createdAt.slice(11, 16)}
            {message.mine && !message.deleted && (message.read ? <CheckCheck className="size-4 text-sky-600 dark:text-sky-400" aria-label="Lida" /> : <Check className="size-4" aria-label="Enviada" />)}
          </span>
        </div>
        <Reactions message={message} onReact={onReact} />
        {isInteractive && (
          <MessageMenu
            message={message}
            isPinned={isPinned}
            isOpen={isMenuOpen}
            onOpenChange={setIsMenuOpen}
            onMoreReactions={() => setIsPicking(true)}
            onReply={onReply}
            onReact={onReact}
            onPin={onPin}
            onForward={onForward}
            onEdit={onSave && message.editable ? () => setIsEditing(true) : undefined}
            onDelete={message.mine ? onDelete : undefined}
          />
        )}
      </div>
      {isPicking && (
        <Dialog open onOpenChange={setIsPicking}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Reagir</DialogTitle>
              <DialogDescription>Escolha um emoji para a mensagem.</DialogDescription>
            </DialogHeader>
            <EmojiGrid
              onPick={(emoji) => {
                setIsPicking(false);
                onReact?.(emoji);
              }}
            />
          </DialogContent>
        </Dialog>
      )}
    </li>
  );
}
