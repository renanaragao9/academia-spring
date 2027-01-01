"use client";

import { MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { createContext, use, useCallback, useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from "react";

import { mutedKey, readStoredText } from "@/features/chat/hooks/useStoredText";
import type { ChatConnectionApi, ChatEvent, ChatSide } from "@/features/chat/types/chatTypes";
import { chatSocketUrl, parseEvent, retryDelay } from "@/features/chat/utils/chat";
import { playNotificationSound } from "@/features/chat/utils/notificationSound";
import { toast } from "@/lib/toast";

const PING_MS = 25_000;
const POLL_MS = 30_000;
const TYPING_MS = 3_200;
const EMPTY: ReadonlySet<number> = new Set();

type Listener = (event: ChatEvent | null) => void;

export interface ChatNotice {
  title: string;
  description?: string;
  href: string;
}

interface ChatContextValue {
  unread: number;
  online: ReadonlySet<number>;
  typing: ReadonlySet<number>;
  refreshUnread: () => void;
  subscribe: (listener: Listener) => () => void;
  watch: (key: number) => () => void;
  sendTyping: (key: number) => void;
}

const noop = () => () => undefined;

const ChatContext = createContext<ChatContextValue>({ unread: 0, online: EMPTY, typing: EMPTY, refreshUnread: () => undefined, subscribe: noop, watch: noop, sendTyping: () => undefined });

export const useChat = () => use(ChatContext);

interface ChatProviderProps {
  api: ChatConnectionApi;
  side: ChatSide;
  describe: (studentId: number) => Promise<ChatNotice>;
  isEnabled?: boolean;
  children: ReactNode;
}

function toggled(current: ReadonlySet<number>, key: number, isOn: boolean): ReadonlySet<number> {
  if (current.has(key) === isOn) return current;
  const next = new Set(current);
  if (isOn) next.add(key);
  else next.delete(key);

  return next;
}

export function ChatProvider({ api, side, describe, isEnabled = true, children }: ChatProviderProps) {
  const router = useRouter();
  const [unread, setUnread] = useState(0);
  const [online, setOnline] = useState<ReadonlySet<number>>(EMPTY);
  const [typing, setTyping] = useState<ReadonlySet<number>>(EMPTY);
  const [listeners] = useState(() => new Set<Listener>());
  const [watched] = useState(() => new Set<number>());
  const socketRef = useRef<WebSocket | null>(null);

  const refreshUnread = useCallback(() => {
    api.unread().then(
      (found) => setUnread(found.unread),
      () => undefined,
    );
  }, [api]);

  const subscribe = useCallback(
    (listener: Listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    [listeners],
  );

  const watch = useCallback(
    (key: number) => {
      watched.add(key);

      return () => {
        watched.delete(key);
      };
    },
    [watched],
  );

  const sendTyping = useCallback((key: number) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) socketRef.current.send(key === 0 ? "typing" : `typing:${key}`);
  }, []);

  const announce = useEffectEvent((studentId: number, key: number) => {
    const isWatching = watched.has(key) && document.visibilityState === "visible";
    if (isWatching || readStoredText("localStorage", mutedKey(key))) return;

    playNotificationSound();
    describe(studentId).then(
      ({ title, description, href }) => toast.info(title, { id: `chat-${key}`, description, icon: MessageCircle, action: { label: "Abrir", onClick: () => router.push(href) } }),
      () => undefined,
    );
  });

  useEffect(() => {
    if (!isEnabled) return;

    let isActive = true;
    let attempt = 0;
    let socket: WebSocket | null = null;
    let retry: ReturnType<typeof setTimeout> | undefined;
    const typingTimers = new Map<number, ReturnType<typeof setTimeout>>();

    function stopTyping(key: number): void {
      clearTimeout(typingTimers.get(key));
      typingTimers.delete(key);
      setTyping((current) => toggled(current, key, false));
    }

    function resync(): void {
      refreshUnread();
      api.presence().then(
        ({ staff, students }) => isActive && setOnline(new Set(side === "staff" ? students : staff ? [0] : [])),
        () => undefined,
      );
      listeners.forEach((listener) => listener(null));
    }

    function handleEvent(event: ChatEvent): void {
      const key = side === "staff" ? (event.studentId ?? 0) : 0;
      if (event.type === "presence") {
        setOnline((current) => toggled(current, key, event.online));
        return;
      }
      if (event.type === "typing") {
        clearTimeout(typingTimers.get(key));
        typingTimers.set(
          key,
          setTimeout(() => stopTyping(key), TYPING_MS),
        );
        setTyping((current) => toggled(current, key, true));
        return;
      }

      refreshUnread();
      if (event.type === "message" && event.fromStaff !== (side === "staff")) {
        stopTyping(key);
        announce(event.studentId, key);
      }
      listeners.forEach((listener) => listener(event));
    }

    function scheduleRetry(): void {
      if (!isActive) return;
      clearTimeout(retry);
      retry = setTimeout(() => void connect(), retryDelay(attempt));
      attempt += 1;
    }

    async function connect(): Promise<void> {
      try {
        const { ticket } = await api.ticket();
        if (!isActive) return;
        const current = new WebSocket(`${chatSocketUrl(window.location, process.env.NEXT_PUBLIC_CHAT_WS_URL)}?ticket=${encodeURIComponent(ticket)}`);
        socket = current;
        socketRef.current = current;
        current.onopen = () => {
          attempt = 0;
          resync();
        };
        current.onmessage = ({ data }) => {
          const event = parseEvent(data);
          if (event && isActive) handleEvent(event);
        };
        current.onclose = () => {
          if (!isActive) return;
          setOnline(EMPTY);
          scheduleRetry();
        };
      } catch {
        scheduleRetry();
      }
    }

    const isOpen = () => socket?.readyState === WebSocket.OPEN;
    const ping = setInterval(() => isOpen() && socket?.send("ping"), PING_MS);
    const poll = setInterval(() => !isOpen() && document.visibilityState === "visible" && resync(), POLL_MS);

    function handleVisible(): void {
      if (document.visibilityState !== "visible") return;
      resync();
      if (!isOpen() && socket?.readyState !== WebSocket.CONNECTING) {
        attempt = 0;
        scheduleRetry();
      }
    }

    refreshUnread();
    void connect();
    document.addEventListener("visibilitychange", handleVisible);

    return () => {
      isActive = false;
      clearTimeout(retry);
      clearInterval(ping);
      clearInterval(poll);
      typingTimers.forEach((timer) => clearTimeout(timer));
      document.removeEventListener("visibilitychange", handleVisible);
      socket?.close();
      socketRef.current = null;
    };
  }, [api, isEnabled, listeners, refreshUnread, side]);

  const value = useMemo(() => ({ unread, online, typing, refreshUnread, subscribe, watch, sendTyping }), [unread, online, typing, refreshUnread, subscribe, watch, sendTyping]);

  return <ChatContext value={value}>{children}</ChatContext>;
}
