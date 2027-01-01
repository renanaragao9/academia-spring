import { useCallback, useEffect, useState } from "react";

import { useChat } from "@/features/chat/components/ChatProvider";
import { listConversations } from "@/features/chat/services/chatApi";
import type { ChatConversation } from "@/features/chat/types/chatTypes";
import { toast } from "@/lib/toast";

export function useConversations(): { conversations: ChatConversation[] | null; reload: () => void } {
  const { subscribe } = useChat();
  const [conversations, setConversations] = useState<ChatConversation[] | null>(null);

  const reload = useCallback(() => {
    listConversations().then(setConversations, () => {
      setConversations((current) => current ?? []);
      toast.error("Não foi possível carregar as conversas.", { id: "chat-conversations" });
    });
  }, []);

  useEffect(() => {
    reload();

    return subscribe(reload);
  }, [reload, subscribe]);

  return { conversations, reload };
}
