import { useCallback, useEffect, useState } from "react";

import { useChat } from "@/features/chat/components/ChatProvider";
import type { ChatMessage, ChatPage, ChatThreadApi } from "@/features/chat/types/chatTypes";
import { mergeLatest, upsertMessage } from "@/features/chat/utils/chat";
import { toast } from "@/lib/toast";

export function useChatThread(api: ChatThreadApi, key: number, canMarkRead: boolean) {
  const { subscribe, refreshUnread, watch } = useChat();
  const [page, setPage] = useState<ChatPage | null>(null);
  const [hasFailed, setHasFailed] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);

  const acknowledge = useCallback(
    (messages: readonly ChatMessage[]) => {
      const hasNew = messages.some(({ mine, read }) => !mine && !read);
      if (canMarkRead && hasNew && document.visibilityState === "visible") api.markRead().then(refreshUnread, () => undefined);
    },
    [api, canMarkRead, refreshUnread],
  );

  const load = useCallback(() => {
    api.list().then(
      (latest) => {
        setPage((current) => mergeLatest(current, latest));
        setHasFailed(false);
        acknowledge(latest.messages);
      },
      () => setHasFailed(true),
    );
  }, [api, acknowledge]);

  const receive = useCallback((message: ChatMessage) => setPage((current) => upsertMessage(current, message)), []);

  useEffect(() => {
    load();

    return subscribe((event) => {
      if (event === null) {
        load();
        return;
      }
      if ((event.type !== "message" && event.type !== "changed") || (key !== 0 && event.studentId !== key)) return;
      if (event.messageId === null) {
        load();
        return;
      }
      api.show(event.messageId).then((message) => {
        receive(message);
        acknowledge([message]);
      }, load);
    });
  }, [api, key, load, receive, acknowledge, subscribe]);

  useEffect(() => watch(key), [key, watch]);

  async function loadOlder(): Promise<void> {
    const before = page?.nextBefore;
    if (!before || isLoadingOlder) return;

    setIsLoadingOlder(true);
    try {
      const older = await api.list({ before });
      setPage((current) => (current ? { ...current, messages: [...older.messages, ...current.messages.filter(({ id }) => id >= before)], nextBefore: older.nextBefore } : older));
    } catch {
      toast.error("Não foi possível carregar as mensagens antigas.");
    } finally {
      setIsLoadingOlder(false);
    }
  }

  async function open(around?: number): Promise<boolean> {
    try {
      const found = await api.list(around === undefined ? {} : { around });
      setPage(found);
      acknowledge(found.messages);

      return true;
    } catch {
      toast.error("Não foi possível abrir as mensagens.");

      return false;
    }
  }

  return { page, hasFailed, isLoadingOlder, load, loadOlder, open, receive };
}
