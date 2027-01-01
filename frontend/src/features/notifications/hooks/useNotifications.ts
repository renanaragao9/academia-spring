import { useCallback, useEffect, useRef, useState } from "react";

import type { NotificationsApi } from "@/features/notifications/services/notificationsApi";
import { appendPage, EMPTY_PAGE, markRead } from "@/features/notifications/utils/pages";
import { toast } from "@/lib/toast";

const READ = "notifications-read";

export function useNotifications(api: NotificationsApi, unreadOnly = false) {
  const [page, setPage] = useState(EMPTY_PAGE);
  const [isLoading, setIsLoading] = useState(true);
  const [hasFailed, setHasFailed] = useState(false);
  const isBusy = useRef(false);

  const load = useCallback(
    (before?: number) => {
      if (isBusy.current) return;
      isBusy.current = true;
      api
        .list(unreadOnly, before)
        .then(
          (found) => {
            setHasFailed(false);
            setPage((current) => (before === undefined ? found : appendPage(current, found)));
          },
          () => setHasFailed(true),
        )
        .finally(() => {
          isBusy.current = false;
          setIsLoading(false);
        });
    },
    [api, unreadOnly],
  );

  useEffect(() => {
    load();
    const apply = (event: Event) => setPage((current) => markRead(current, (event as CustomEvent<number | null>).detail, unreadOnly));
    window.addEventListener(READ, apply);

    return () => window.removeEventListener(READ, apply);
  }, [load, unreadOnly]);

  const last = page.items.at(-1)?.id;
  const reload = useCallback(() => load(), [load]);
  const loadMore = useCallback(() => load(last), [load, last]);

  function read(id: number | null): void {
    window.dispatchEvent(new CustomEvent(READ, { detail: id }));
    (id === null ? api.readAll() : api.read(id)).catch(() => {
      toast.error("Não foi possível marcar como lida.");
      load();
    });
  }

  return { ...page, isLoading, hasFailed, reload, loadMore, read };
}
