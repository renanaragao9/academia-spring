import type { ChatConnectionApi, ChatConversation, ChatGif, ChatMessage, ChatPage, ChatPresence, ChatThreadApi } from "@/features/chat/types/chatTypes";
import { api } from "@/lib/api/client";
import type { ApiRequestInit } from "@/lib/api/request";

type Request = <T>(path: string, init?: ApiRequestInit) => Promise<T>;

function withQuery(path: string, query: object): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) if (value !== undefined) params.set(key, String(value));

  return params.size > 0 ? `${path}?${params}` : path;
}

export function createChatConnection(request: Request): ChatConnectionApi {
  return {
    ticket: () => request<{ ticket: string }>("chat/ticket"),
    unread: () => request<{ unread: number }>("chat/unread"),
    presence: () => request<ChatPresence>("chat/presence"),
  };
}

export function createChatThread(request: Request, base: string): ChatThreadApi {
  return {
    list: (query = {}) => request<ChatPage>(withQuery(`${base}/messages`, query)),
    show: (id) => request<ChatMessage>(`${base}/messages/${id}`),
    send: ({ content, replyToId, files }) => {
      const body = new FormData();
      body.append("content", content);
      if (replyToId !== null) body.append("replyToId", String(replyToId));
      files.forEach((file) => body.append("files", file));

      return request<ChatMessage>(`${base}/messages`, { method: "POST", body });
    },
    sendGif: (url, replyToId) => request<ChatMessage>(`${base}/gif`, { method: "POST", json: { url, replyToId } }),
    edit: (id, content) => request<ChatMessage>(`${base}/messages/${id}`, { method: "PUT", json: { content } }),
    remove: (id) => request<ChatMessage>(`${base}/messages/${id}`, { method: "DELETE" }),
    react: (id, emoji) => request<ChatMessage>(`${base}/messages/${id}/reaction`, { method: "PUT", json: { emoji } }),
    pin: (messageId) => request<null>(`${base}/pin`, { method: "PUT", json: { messageId } }),
    markRead: () => request<null>(`${base}/read`, { method: "PUT" }),
    searchGifs: (query) => request<ChatGif[]>(withQuery("chat/gifs", { q: query || undefined })),
  };
}

export const panelChatConnection = createChatConnection(api);

export const panelChatThread = (studentId: number) => createChatThread(api, `chat/conversations/${studentId}`);

export const listConversations = () => api<ChatConversation[]>("chat/conversations");

export const updateConversation = (studentId: number, state: { pinned?: boolean; archived?: boolean; unread?: boolean }) =>
  api<null>(`chat/conversations/${studentId}/state`, { method: "PUT", json: state });

export const forwardMessage = (studentId: number, messageId: number, studentIds: number[]) =>
  api<null>(`chat/conversations/${studentId}/messages/${messageId}/forward`, { method: "POST", json: { studentIds } });
