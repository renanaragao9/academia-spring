"use client";

import { ArrowDown, ArrowLeft, Images, Loader2, MessageCircle, Pin, RefreshCw, Reply, Search, Upload, WifiOff, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type DragEvent, type ReactNode, type UIEvent } from "react";

import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { ChatComposer } from "@/features/chat/components/ChatComposer";
import { ChatLightbox } from "@/features/chat/components/ChatLightbox";
import { ChatPanel } from "@/features/chat/components/ChatPanel";
import { useChat } from "@/features/chat/components/ChatProvider";
import { ComposerFiles } from "@/features/chat/components/ComposerFiles";
import { MessageBubble } from "@/features/chat/components/MessageBubble";
import { MAX_FILES, MAX_TOTAL_BYTES } from "@/features/chat/constants/chatConstants";
import { useChatThread } from "@/features/chat/hooks/useChatThread";
import { draftKey, useStoredText } from "@/features/chat/hooks/useStoredText";
import { useToday } from "@/features/chat/hooks/useToday";
import type { ChatMessage, ChatPanelMode, ChatThreadApi } from "@/features/chat/types/chatTypes";
import { groupByDay, kindOf, messagePreview } from "@/features/chat/utils/chat";
import { dayLabel } from "@/features/community/utils/community";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { ApiError } from "@/lib/api/errors";
import { MEDIA_TYPES } from "@/lib/media";
import { resizePhoto } from "@/lib/resizePhoto";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const RESIZE_FROM_BYTES = 1024 * 1024;
const NEAR_BOTTOM_PX = 80;
const NEAR_TOP_PX = 150;

export interface ChatThreadProps {
  api: ChatThreadApi;
  studentId?: number;
  peer: { name: string; imagePath: string | null; href?: string };
  today: string;
  emptyDescription: string;
  canSend?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
  isCompact?: boolean;
  actions?: ReactNode;
  onBack?: () => void;
  onForward?: (message: ChatMessage) => void;
}

const errorMessage = (caught: unknown, fallback: string) => (caught instanceof ApiError ? caught.message : fallback);

const shrink = async (file: File) => (MEDIA_TYPES.image.includes(file.type) && file.size > RESIZE_FROM_BYTES ? resizePhoto(file).catch(() => file) : file);

export function ChatThread({ api, studentId, peer, today: initialToday, emptyDescription, canSend = true, canUpdate = true, canDelete = true, isCompact = false, actions, onBack, onForward }: ChatThreadProps) {
  const key = studentId ?? 0;
  const today = useToday(initialToday);
  const { online, typing, sendTyping } = useChat();
  const { page, hasFailed, isLoadingOlder, load, loadOlder, open, receive } = useChatThread(api, key, canUpdate);
  const [text, setText] = useStoredText("sessionStorage", draftKey(key === 0 ? "student" : String(key)));
  const [files, setFiles] = useState<File[]>([]);
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [deleting, setDeleting] = useState<ChatMessage | null>(null);
  const [panel, setPanel] = useState<ChatPanelMode | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [awayFrom, setAwayFrom] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const jumpRef = useRef<number | null>(null);

  const messages = page?.messages ?? [];
  const lastId = messages.at(-1)?.id ?? 0;
  const unseen = awayFrom === null ? 0 : messages.filter(({ id, mine }) => !mine && id > awayFrom).length;
  const images = messages.flatMap(({ gifUrl, attachments }) => [...(gifUrl ? [gifUrl] : []), ...attachments.filter(({ mime }) => kindOf(mime) === "image").map(({ url }) => url)]);
  const isTyping = typing.has(key);
  const status = isTyping ? "digitando..." : online.has(key) ? "Online" : "Offline";

  function flash(id: number): boolean {
    const element = scrollerRef.current?.querySelector(`[data-message="${id}"]`);
    if (!element) return false;
    element.scrollIntoView({ block: "center" });
    element.animate([{ backgroundColor: "rgb(250 204 21 / 0.35)" }, { backgroundColor: "transparent" }], { duration: 1800 });

    return true;
  }

  useEffect(() => {
    if (jumpRef.current === null) return;
    const id = jumpRef.current;
    jumpRef.current = null;
    const element = scrollerRef.current?.querySelector(`[data-message="${id}"]`);
    element?.scrollIntoView({ block: "center" });
    element?.animate([{ backgroundColor: "rgb(250 204 21 / 0.35)" }, { backgroundColor: "transparent" }], { duration: 1800 });
  }, [page]);

  async function jump(id: number): Promise<void> {
    setPanel(null);
    if (flash(id)) return;
    jumpRef.current = id;
    if (!(await open(id))) jumpRef.current = null;
  }

  function goToEnd(): void {
    setAwayFrom(null);
    if (page?.hasNewer) void open();
    scrollerRef.current?.scrollTo({ top: 0 });
  }

  function handleScroll({ currentTarget }: UIEvent<HTMLDivElement>): void {
    const { scrollTop, scrollHeight, clientHeight } = currentTarget;
    const isNear = Math.abs(scrollTop) < NEAR_BOTTOM_PX;
    if (isNear) setAwayFrom(null);
    else if (awayFrom === null) setAwayFrom(lastId);
    if (scrollHeight - clientHeight - Math.abs(scrollTop) < NEAR_TOP_PX) void loadOlder();
  }

  async function addFiles(chosen: File[]): Promise<void> {
    if (chosen.length === 0) return;
    const next = [...files, ...(await Promise.all(chosen.map(shrink)))];
    if (next.length > MAX_FILES) {
      toast.error(`Envie no máximo ${MAX_FILES} arquivos por mensagem.`);
      return;
    }
    if (next.reduce((total, { size }) => total + size, 0) > MAX_TOTAL_BYTES) {
      toast.error("Os arquivos juntos podem ter até 10 MB.");
      return;
    }
    setFiles(next);
  }

  async function deliver(request: () => Promise<ChatMessage>): Promise<boolean> {
    if (isSending) return false;
    setIsSending(true);
    try {
      const message = await request();
      setReplyTo(null);
      if (page?.hasNewer) await open();
      else receive(message);
      setAwayFrom(null);
      scrollerRef.current?.scrollTo({ top: 0 });

      return true;
    } catch (caught) {
      toast.error(errorMessage(caught, "Não foi possível enviar. Tente de novo."));

      return false;
    } finally {
      setIsSending(false);
    }
  }

  async function send(): Promise<void> {
    const wasSent = await deliver(() => api.send({ content: text.trim(), replyToId: replyTo?.id ?? null, files }));
    if (!wasSent) return;
    setText("");
    setFiles([]);
  }

  async function change(request: () => Promise<ChatMessage>, fallback: string): Promise<boolean> {
    try {
      receive(await request());

      return true;
    } catch (caught) {
      toast.error(errorMessage(caught, fallback));

      return false;
    }
  }

  async function pin(messageId: number | null): Promise<void> {
    try {
      await api.pin(messageId);
      load();
    } catch (caught) {
      toast.error(errorMessage(caught, "Não foi possível fixar."));
    }
  }

  function reply(message: ChatMessage): void {
    setReplyTo(message);
    inputRef.current?.focus();
  }

  const hasFiles = (event: DragEvent) => canSend && event.dataTransfer.types.includes("Files");

  return (
    <div
      className="@container relative flex min-h-0 min-w-0 flex-1 flex-col"
      onDragOver={(event) => {
        if (!hasFiles(event)) return;
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget as Node | null) && setIsDragging(false)}
      onDrop={(event) => {
        setIsDragging(false);
        if (!hasFiles(event)) return;
        event.preventDefault();
        void addFiles(Array.from(event.dataTransfer.files));
      }}
    >
      <header className={cn("flex shrink-0 items-center gap-3 border-b px-4", isCompact ? "h-15 gap-1 px-2" : "h-18")}>
        {onBack && (
          <Button type="button" variant="ghost" size="icon" className={cn("rounded-full", !isCompact && "lg:hidden")} aria-label="Voltar para as conversas" onClick={onBack}>
            <ArrowLeft />
          </Button>
        )}
        <span className="relative">
          <UserAvatar name={peer.name} imagePath={peer.imagePath} className="size-11" />
          {online.has(key) && <span className="absolute right-0 bottom-0 size-3 rounded-full border-2 border-card bg-green-600" aria-hidden="true" />}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <h2 className="truncate leading-tight font-bold">
            {peer.href ? (
              <Link href={peer.href} className="hover:underline">
                {peer.name}
              </Link>
            ) : (
              peer.name
            )}
          </h2>
          <span aria-live="polite" className={cn("truncate text-sm", isTyping ? "font-semibold" : "text-muted-foreground")}>
            {status}
          </span>
        </div>
        <Button type="button" variant="ghost" size="icon" className="rounded-full" title="Buscar" aria-label="Buscar nas mensagens" onClick={() => setPanel("search")}>
          <Search />
        </Button>
        <Button type="button" variant="ghost" size="icon" className="rounded-full" title="Mídia, arquivos e áudios" aria-label="Mídia, arquivos e áudios" onClick={() => setPanel("media")}>
          <Images />
        </Button>
        {actions}
      </header>

      {page?.pinned && (
        <div className="flex shrink-0 items-center gap-2 border-b bg-muted/40 py-1.5 pr-2 pl-4">
          <Pin className="size-4 shrink-0 text-brand" aria-hidden="true" />
          <button type="button" onClick={() => void jump(page.pinned?.id ?? 0)} className="flex min-w-0 flex-1 cursor-pointer flex-col text-left text-xs">
            <span className="font-bold">Mensagem fixada</span>
            <span className="truncate text-muted-foreground">{messagePreview(page.pinned)}</span>
          </button>
          {canUpdate && (
            <Button type="button" variant="ghost" size="icon" className="rounded-full" aria-label="Desafixar mensagem" onClick={() => void pin(null)}>
              <X />
            </Button>
          )}
        </div>
      )}

      {page ? (
        <div className="relative flex min-h-0 flex-1 flex-col">
          <div ref={scrollerRef} onScroll={handleScroll} className="flex min-h-0 flex-1 flex-col-reverse overflow-x-hidden overflow-y-auto overscroll-contain bg-muted/25 p-4">
            {messages.length === 0 ? (
              <EmptyState icon={MessageCircle} title="Nenhuma mensagem ainda" description={emptyDescription} className="m-auto" />
            ) : (
              <>
                {isTyping && (
                  <div aria-hidden="true" className="mt-3 flex w-fit gap-1 rounded-full bg-muted px-3 py-2.5">
                    {[0, 150, 300].map((delay) => (
                      <span key={delay} style={{ animationDelay: `${delay}ms` }} className="size-1.5 animate-bounce rounded-full bg-muted-foreground motion-reduce:animate-none" />
                    ))}
                  </div>
                )}
                <div role="log" aria-label="Mensagens" className="mb-auto flex flex-col gap-4">
                  {page.nextBefore !== null && (
                    <Button type="button" variant="outline" size="sm" className="self-center" disabled={isLoadingOlder} onClick={() => void loadOlder()}>
                      {isLoadingOlder && <Loader2 className="animate-spin" />} Ver mensagens antigas
                    </Button>
                  )}
                  {groupByDay(messages).map(({ day, messages: sent }) => (
                    <section key={day} className="flex flex-col gap-3">
                      <h3 className="self-center rounded-full border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground">{dayLabel(day, today)}</h3>
                      <ul className="flex flex-col gap-3">
                        {sent.map((message) => (
                          <MessageBubble
                            key={message.id}
                            message={message}
                            peer={peer}
                            isPinned={page.pinned?.id === message.id}
                            onImage={setImage}
                            onJump={(id) => void jump(id)}
                            onReply={canSend ? () => reply(message) : undefined}
                            onReact={canUpdate ? (emoji) => void change(() => api.react(message.id, emoji), "Não foi possível reagir.") : undefined}
                            onPin={canUpdate ? () => void pin(page.pinned?.id === message.id ? null : message.id) : undefined}
                            onForward={onForward ? () => onForward(message) : undefined}
                            onSave={canUpdate ? (content) => change(() => api.edit(message.id, content), "Não foi possível editar a mensagem.") : undefined}
                            onDelete={canDelete ? () => setDeleting(message) : undefined}
                          />
                        ))}
                      </ul>
                    </section>
                  ))}
                </div>
              </>
            )}
          </div>
          {(awayFrom !== null || page.hasNewer) && (
            <button type="button" onClick={goToEnd} className="absolute right-4 bottom-3 z-10 flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full border bg-card px-4 text-sm font-bold shadow-lg outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
              <ArrowDown className="size-4" aria-hidden="true" />
              {unseen > 0 ? `${unseen} ${unseen === 1 ? "nova mensagem" : "novas mensagens"}` : "Ir para o fim"}
            </button>
          )}
        </div>
      ) : hasFailed ? (
        <div className="m-auto flex flex-col items-center gap-3 p-6">
          <EmptyState icon={WifiOff} title="Não foi possível carregar as mensagens" size="compact" />
          <Button type="button" variant="outline" onClick={load}>
            <RefreshCw /> Tentar de novo
          </Button>
        </div>
      ) : (
        <Loader2 className="m-auto size-6 animate-spin text-muted-foreground" aria-label="Carregando mensagens" />
      )}

      {canSend && (
        <>
          <ComposerFiles files={files} onRemove={(index) => setFiles(files.filter((_, position) => position !== index))} />
          {replyTo && (
            <div className="flex shrink-0 items-center gap-2 border-t bg-card px-3 py-2">
              <Reply className="size-4 shrink-0 text-brand" aria-hidden="true" />
              <div className="min-w-0 flex-1 rounded-r-lg border-l-4 border-brand bg-muted px-2.5 py-1.5 text-xs">
                <p className="truncate font-bold">Respondendo a {replyTo.mine ? "você" : peer.name}</p>
                <p className="truncate text-muted-foreground">{messagePreview(replyTo)}</p>
              </div>
              <Button type="button" variant="ghost" size="icon" className="rounded-full" aria-label="Cancelar resposta" onClick={() => setReplyTo(null)}>
                <X />
              </Button>
            </div>
          )}
          <ChatComposer
            text={text}
            hasFiles={files.length > 0}
            isSending={isSending}
            isCompact={isCompact}
            inputRef={inputRef}
            searchGifs={api.searchGifs}
            onText={setText}
            onTyping={() => sendTyping(key)}
            onFiles={(chosen) => void addFiles(chosen)}
            onSend={() => void send()}
            onAudio={(file) => void deliver(() => api.send({ content: "", replyToId: replyTo?.id ?? null, files: [file] }))}
            onGif={(url) => void deliver(() => api.sendGif(url, replyTo?.id ?? null))}
          />
        </>
      )}

      {isDragging && (
        <div className="pointer-events-none absolute inset-2 z-30 flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand bg-card/95 font-bold">
          <Upload className="size-10 text-brand" aria-hidden="true" /> Solte os arquivos aqui
        </div>
      )}
      {panel && <ChatPanel api={api} mode={panel} peerName={peer.name} today={today} onMode={setPanel} onImage={setImage} onJump={(id) => void jump(id)} onClose={() => setPanel(null)} />}
      {image && <ChatLightbox urls={images} current={image} onChange={setImage} onClose={() => setImage(null)} />}
      <DeleteDialog
        name={deleting ? messagePreview(deleting) : null}
        title="Apagar mensagem"
        warning="A mensagem some para os dois lados da conversa."
        successMessage="Mensagem apagada."
        errorMessage="Não foi possível apagar."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (deleting) receive(await api.remove(deleting.id));
        }}
        onDeleted={() => setReplyTo((current) => (current?.id === deleting?.id ? null : current))}
        onOpenChange={(isOpen) => !isOpen && setDeleting(null)}
      />
    </div>
  );
}
