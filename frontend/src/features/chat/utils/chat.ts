import type { ChatEvent, ChatKind, ChatMessage, ChatPage } from "@/features/chat/types/chatTypes";
import { plainText } from "@/features/chat/utils/richText";

const RETRY_LIMIT_MS = 30_000;

const KIND_LABELS: Record<ChatKind, string> = { gif: "GIF", image: "📷 Foto", video: "🎥 Vídeo", audio: "🎤 Áudio", file: "📎 Arquivo" };

export function chatSocketUrl({ protocol, host, hostname }: Pick<Location, "protocol" | "host" | "hostname">, configured?: string): string {
  if (configured) return configured;

  return protocol === "https:" ? `wss://${host}/ws/chat` : `ws://${hostname}:8080/ws/chat`;
}

export function retryDelay(attempt: number): number {
  return Math.min(RETRY_LIMIT_MS, 1000 * 2 ** attempt);
}

export function parseEvent(data: unknown): ChatEvent | null {
  try {
    const event = JSON.parse(String(data)) as ChatEvent | null;

    return event && typeof event === "object" && "type" in event ? event : null;
  } catch {
    return null;
  }
}

export function mergeLatest(current: ChatPage | null, latest: ChatPage): ChatPage {
  if (current?.hasNewer) return { ...current, pinned: latest.pinned };

  const oldest = latest.messages.at(0)?.id;
  if (!current || oldest === undefined) return latest;

  const isContinuous = current.messages.some(({ id }) => id >= oldest);
  if (!isContinuous && latest.nextBefore !== null) return latest;

  const wasRead = latest.messages.some(({ mine, read }) => mine && read);
  const older = current.messages.filter(({ id }) => id < oldest).map((message) => (wasRead && message.mine ? { ...message, read: true } : message));

  return { ...latest, messages: [...older, ...latest.messages], nextBefore: older.length > 0 ? current.nextBefore : latest.nextBefore };
}

export function upsertMessage(page: ChatPage | null, message: ChatMessage): ChatPage | null {
  if (!page) return page;

  const pinned = page.pinned?.id === message.id ? (message.deleted ? null : message) : page.pinned;
  if (page.messages.some(({ id }) => id === message.id)) {
    return { ...page, pinned, messages: page.messages.map((item) => (item.id === message.id ? message : item)) };
  }
  const isNewest = message.id > (page.messages.at(-1)?.id ?? 0);
  if (page.hasNewer || !isNewest) return { ...page, pinned };

  return { ...page, pinned, messages: [...page.messages, message] };
}

export function groupByDay(messages: readonly ChatMessage[]): { day: string; messages: ChatMessage[] }[] {
  const groups: { day: string; messages: ChatMessage[] }[] = [];

  for (const message of messages) {
    const day = message.createdAt.slice(0, 10);
    const last = groups.at(-1);
    if (last?.day === day) last.messages.push(message);
    else groups.push({ day, messages: [message] });
  }

  return groups;
}

export function badgeLabel(count: number): string {
  return count > 99 ? "99+" : String(count);
}

export function kindOf(mime: string): ChatKind {
  if (mime.startsWith("image/")) return "image";
  if (mime.startsWith("video/")) return "video";

  return mime.startsWith("audio/") ? "audio" : "file";
}

export function messageKind({ gifUrl, attachments }: Pick<ChatMessage, "gifUrl" | "attachments">): ChatKind | null {
  if (gifUrl) return "gif";

  return attachments.length > 0 ? kindOf(attachments[0].mime) : null;
}

export function previewText({ content, kind, deleted }: { content: string; kind: ChatKind | null; deleted: boolean }): string {
  if (deleted) return "Mensagem apagada";
  const text = plainText(content);
  if (!kind) return text;

  return text ? `${KIND_LABELS[kind]}: ${text}` : KIND_LABELS[kind];
}

export const messagePreview = (message: ChatMessage) => previewText({ content: message.content, kind: messageKind(message), deleted: message.deleted });

export function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1).replace(".", ",")} MB`;
}

export function formatSeconds(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));

  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function extensionOf(name: string): string {
  return (name.includes(".") ? (name.split(".").pop() ?? "") : "").toLowerCase().slice(0, 4);
}

export function extensionTone(extension: string): string {
  if (extension === "pdf") return "bg-red-500/15 text-red-700 dark:text-red-400";
  if (/^(docx?|odt)$/.test(extension)) return "bg-sky-500/15 text-sky-700 dark:text-sky-400";
  if (/^(xlsx?|csv|ods)$/.test(extension)) return "bg-green-500/15 text-green-700 dark:text-green-400";
  if (/^(pptx?|odp)$/.test(extension)) return "bg-orange-500/15 text-orange-700 dark:text-orange-400";

  return "bg-muted text-muted-foreground";
}
