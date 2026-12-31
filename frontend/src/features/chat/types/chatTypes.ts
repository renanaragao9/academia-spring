export type ChatKind = "gif" | "image" | "video" | "audio" | "file";
export type ChatPanelMode = "search" | "media" | "docs" | "audio" | "links";
export type ChatSide = "staff" | "student";

export interface ChatAttachment {
  id: number;
  name: string;
  mime: string;
  size: number;
  url: string;
}

export interface ChatReply {
  id: number;
  content: string;
  mine: boolean;
  userName: string | null;
  deleted: boolean;
  kind: ChatKind | null;
}

export interface ChatMessage {
  id: number;
  content: string;
  createdAt: string;
  mine: boolean;
  read: boolean;
  userName: string | null;
  edited: boolean;
  deleted: boolean;
  forwarded: boolean;
  editable: boolean;
  gifUrl: string | null;
  myReaction: string | null;
  otherReaction: string | null;
  reply: ChatReply | null;
  attachments: ChatAttachment[];
}

export interface ChatPage {
  messages: ChatMessage[];
  nextBefore: number | null;
  hasNewer: boolean;
  pinned: ChatMessage | null;
}

export interface ChatConversation {
  studentId: number;
  name: string;
  imagePath: string | null;
  active: boolean;
  lastMessage: string;
  lastKind: ChatKind | null;
  lastDeleted: boolean;
  lastRead: boolean;
  lastAt: string;
  lastMine: boolean;
  unread: number;
  pinned: boolean;
  archived: boolean;
}

export interface ChatGif {
  id: string;
  title: string;
  url: string;
  preview: string;
}

export interface ChatPresence {
  staff: boolean;
  students: number[];
}

export interface ChatPerson {
  id: number;
  name: string;
  imagePath: string | null;
}

export type ChatEvent =
  | { type: "message" | "changed"; studentId: number; messageId: number | null; fromStaff: boolean }
  | { type: "typing"; studentId: number }
  | { type: "presence"; studentId: number | null; online: boolean };

export interface ChatConnectionApi {
  ticket: () => Promise<{ ticket: string }>;
  unread: () => Promise<{ unread: number }>;
  presence: () => Promise<ChatPresence>;
}

export interface ChatQuery {
  before?: number;
  around?: number;
  q?: string;
  kind?: string;
}

export interface ChatDraft {
  content: string;
  replyToId: number | null;
  files: readonly File[];
}

export interface ChatThreadApi {
  list: (query?: ChatQuery) => Promise<ChatPage>;
  show: (id: number) => Promise<ChatMessage>;
  send: (draft: ChatDraft) => Promise<ChatMessage>;
  sendGif: (url: string, replyToId: number | null) => Promise<ChatMessage>;
  edit: (id: number, content: string) => Promise<ChatMessage>;
  remove: (id: number) => Promise<ChatMessage>;
  react: (id: number, emoji: string | null) => Promise<ChatMessage>;
  pin: (messageId: number | null) => Promise<unknown>;
  markRead: () => Promise<unknown>;
  searchGifs: (query: string) => Promise<ChatGif[]>;
}
