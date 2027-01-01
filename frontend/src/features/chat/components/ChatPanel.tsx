"use client";

import { ExternalLink, Loader2, Search, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChatVideo, FileLink } from "@/features/chat/components/AttachmentView";
import { AudioPlayer } from "@/features/chat/components/AudioPlayer";
import { PANEL_TABS } from "@/features/chat/constants/chatConstants";
import type { ChatMessage, ChatPage, ChatPanelMode, ChatThreadApi } from "@/features/chat/types/chatTypes";
import { kindOf, messagePreview } from "@/features/chat/utils/chat";
import { linksOf, shortUrl } from "@/features/chat/utils/richText";
import { stampLabel } from "@/features/community/utils/community";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

const DEBOUNCE_MS = 300;

interface ChatPanelProps {
  api: ChatThreadApi;
  mode: ChatPanelMode;
  peerName: string;
  today: string;
  onMode: (mode: ChatPanelMode) => void;
  onImage: (url: string) => void;
  onJump: (id: number) => void;
  onClose: () => void;
}

const authorOf = (message: ChatMessage, peerName: string) => (message.mine ? (message.userName ?? "Você") : peerName);

function Results({ messages, mode, peerName, today, onImage, onJump }: Pick<ChatPanelProps, "mode" | "peerName" | "today" | "onImage" | "onJump"> & { messages: ChatMessage[] }) {
  const detail = (message: ChatMessage) => `${authorOf(message, peerName)} · ${stampLabel(message.createdAt, today)}`;
  const files = messages.flatMap((message) => message.attachments.map((attachment) => ({ attachment, message })));

  if (mode === "media") {
    return (
      <ul className="grid grid-cols-3 gap-1.5 @2xl:grid-cols-4">
        {messages.flatMap((message) => {
          const images = [...(message.gifUrl ? [message.gifUrl] : []), ...message.attachments.filter(({ mime }) => kindOf(mime) === "image").map(({ url }) => url)];
          const videos = message.attachments.filter(({ mime }) => kindOf(mime) === "video");

          return [
            ...images.map((url) => (
              <li key={url + message.id}>
                <button type="button" aria-label={`Ampliar imagem de ${detail(message)}`} onClick={() => onImage(url)} className="aspect-square w-full cursor-pointer overflow-hidden rounded-lg bg-muted outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                  <Image src={url} alt="" width={240} height={240} unoptimized className="size-full object-cover" />
                </button>
              </li>
            )),
            ...videos.map((video) => (
              <li key={video.id}>
                <ChatVideo attachment={video} className="aspect-square h-auto w-full rounded-lg" />
              </li>
            )),
          ];
        })}
      </ul>
    );
  }

  if (mode === "audio" || mode === "docs") {
    return (
      <ul className="flex flex-col gap-3">
        {files
          .filter(({ attachment }) => kindOf(attachment.mime) === (mode === "audio" ? "audio" : "file"))
          .map(({ attachment, message }) => (
            <li key={attachment.id} className="rounded-xl bg-muted p-2">
              {mode === "audio" ? (
                <>
                  <p className="mb-1 px-2 text-xs text-muted-foreground">{detail(message)}</p>
                  <AudioPlayer src={attachment.url} className="w-full" />
                </>
              ) : (
                <FileLink attachment={attachment} detail={detail(message)} />
              )}
            </li>
          ))}
      </ul>
    );
  }

  if (mode === "links") {
    return (
      <ul className="flex flex-col gap-2">
        {messages.flatMap((message) =>
          linksOf(message.content).map((url) => (
            <li key={`${message.id}-${url}`} className="flex items-center gap-2 rounded-xl border p-3">
              <a href={url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-bold underline underline-offset-2">{shortUrl(url)}</span>
                <span className="truncate text-xs text-muted-foreground">{detail(message)}</span>
              </a>
              <Button type="button" size="icon" variant="ghost" className="rounded-full" title="Ir para a mensagem" aria-label="Ir para a mensagem" onClick={() => onJump(message.id)}>
                <ExternalLink />
              </Button>
            </li>
          )),
        )}
      </ul>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {messages.map((message) => (
        <li key={message.id}>
          <button type="button" onClick={() => onJump(message.id)} className="flex w-full cursor-pointer flex-col gap-0.5 rounded-xl border p-3 text-left outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50">
            <span className="text-xs text-muted-foreground">{detail(message)}</span>
            <span className="line-clamp-3 wrap-anywhere">{messagePreview(message)}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function ChatPanel({ api, mode, peerName, today, onMode, onImage, onJump, onClose }: ChatPanelProps) {
  const [text, setText] = useState("");
  const [loaded, setLoaded] = useState<{ key: string; page: ChatPage | null } | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const query = mode === "search" ? text.trim() : "";
  const key = `${mode}:${query}`;
  const isIdle = mode === "search" && !query;
  const isLoading = !isIdle && loaded?.key !== key;
  const page = loaded?.key === key ? loaded.page : null;
  const { empty } = PANEL_TABS.find(({ id }) => id === mode) ?? PANEL_TABS[0];

  useEffect(() => {
    if (isIdle) return;

    let isActive = true;
    const timer = setTimeout(
      () => {
        api.list(mode === "search" ? { q: query } : { kind: mode }).then(
          (found) => isActive && setLoaded({ key, page: found }),
          () => {
            if (!isActive) return;
            setLoaded({ key, page: null });
            toast.error("Não foi possível carregar.");
          },
        );
      },
      mode === "search" ? DEBOUNCE_MS : 0,
    );

    return () => {
      isActive = false;
      clearTimeout(timer);
    };
  }, [api, isIdle, key, mode, query]);

  async function loadMore(before: number): Promise<void> {
    setIsLoadingMore(true);
    try {
      const more = await api.list(mode === "search" ? { q: query, before } : { kind: mode, before });
      setLoaded((current) => (current?.key === key && current.page ? { key, page: { ...more, messages: [...current.page.messages, ...more.messages] } } : current));
    } catch {
      toast.error("Não foi possível carregar mais.");
    } finally {
      setIsLoadingMore(false);
    }
  }

  return (
    <section aria-label="Busca e arquivos da conversa" className="absolute inset-0 z-20 flex flex-col bg-card">
      <div className="flex shrink-0 items-center gap-2 border-b p-3">
        <div className="grid min-w-0 flex-1 grid-cols-5 gap-1 rounded-full bg-muted p-1">
          {PANEL_TABS.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={mode === id} onClick={() => onMode(id)} className={cn("cursor-pointer truncate rounded-full px-1 py-2 text-xs font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 @lg:text-sm", mode === id ? "bg-brand text-brand-foreground" : "text-muted-foreground hover:text-foreground")}>
              {label}
            </button>
          ))}
        </div>
        <Button type="button" variant="ghost" size="icon" className="rounded-full" aria-label="Voltar para a conversa" onClick={onClose}>
          <X />
        </Button>
      </div>
      {mode === "search" && (
        <div className="relative shrink-0 border-b p-3">
          <Search className="pointer-events-none absolute top-1/2 left-6 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input autoFocus value={text} onChange={(event) => setText(event.target.value)} placeholder="Buscar nas mensagens" aria-label="Buscar nas mensagens" className="pl-9" />
        </div>
      )}
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-3">
        {isLoading ? (
          <Loader2 className="mx-auto my-10 size-6 animate-spin text-muted-foreground" aria-label="Carregando" />
        ) : page && page.messages.length > 0 ? (
          <Results messages={page.messages} mode={mode} peerName={peerName} today={today} onImage={onImage} onJump={onJump} />
        ) : (
          <p className="py-10 text-center text-muted-foreground">{query ? "Nenhuma mensagem encontrada." : empty}</p>
        )}
        {page?.nextBefore && (
          <Button type="button" variant="outline" className="self-center" disabled={isLoadingMore} onClick={() => void loadMore(page.nextBefore ?? 0)}>
            {isLoadingMore && <Loader2 className="animate-spin" />} Ver mais
          </Button>
        )}
      </div>
    </section>
  );
}
