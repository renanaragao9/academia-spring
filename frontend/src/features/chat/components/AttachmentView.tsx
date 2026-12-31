"use client";

import { Download, Loader2, Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { AudioPlayer } from "@/features/chat/components/AudioPlayer";
import { useBlobUrl } from "@/features/chat/hooks/useBlobUrl";
import type { ChatAttachment } from "@/features/chat/types/chatTypes";
import { extensionOf, extensionTone, formatSize, kindOf } from "@/features/chat/utils/chat";
import { cn } from "@/lib/utils";

export function FileBadge({ name }: { name: string }) {
  const extension = extensionOf(name);

  return <span className={cn("grid size-11 shrink-0 place-items-center rounded-lg text-xs font-extrabold uppercase", extensionTone(extension))}>{extension || "arq"}</span>;
}

export function ChatVideo({ attachment, className }: { attachment: ChatAttachment; className?: string }) {
  const [isRequested, setIsRequested] = useState(false);
  const { url, hasFailed } = useBlobUrl(attachment.url, isRequested);

  if (url) return <video src={url} controls autoPlay playsInline aria-label={attachment.name} className={cn("max-h-72 w-full rounded-xl bg-black", className)} />;

  return (
    <button type="button" onClick={() => setIsRequested(true)} disabled={isRequested} aria-label={`Ver vídeo ${attachment.name}`} className={cn("flex h-36 w-64 max-w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl bg-black p-3 text-white", className)}>
      <span className="grid size-12 place-items-center rounded-full bg-white/20">{isRequested && !hasFailed ? <Loader2 className="size-6 animate-spin" /> : <Play className="ml-0.5 size-6 fill-current" />}</span>
      <span className="max-w-full truncate text-xs">{hasFailed ? "Vídeo indisponível" : `Vídeo · ${formatSize(attachment.size)}`}</span>
    </button>
  );
}

export function FileLink({ attachment, detail }: { attachment: ChatAttachment; detail?: string }) {
  return (
    <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="flex min-w-0 items-center gap-3 rounded-xl bg-background/70 p-2 pr-3 text-foreground outline-none hover:bg-background focus-visible:ring-3 focus-visible:ring-ring/50">
      <FileBadge name={attachment.name} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-bold">{attachment.name}</span>
        <span className="truncate text-xs text-muted-foreground">
          {formatSize(attachment.size)}
          {detail && ` · ${detail}`}
        </span>
      </span>
      <Download className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
    </a>
  );
}

export function AttachmentView({ attachment, onImage }: { attachment: ChatAttachment; onImage: (url: string) => void }) {
  const kind = kindOf(attachment.mime);

  if (kind === "audio") return <AudioPlayer src={attachment.url} />;
  if (kind === "video") return <ChatVideo attachment={attachment} />;
  if (kind === "image") {
    return (
      <button type="button" onClick={() => onImage(attachment.url)} aria-label={`Ampliar ${attachment.name}`} className="w-fit max-w-full cursor-pointer overflow-hidden rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
        <Image src={attachment.url} alt={attachment.name} width={320} height={240} unoptimized className="h-auto max-h-64 w-auto max-w-full object-cover" />
      </button>
    );
  }

  return <FileLink attachment={attachment} />;
}
