import type { NotificationPage } from "@/features/notifications/types/notificationTypes";

export const EMPTY_PAGE: NotificationPage = { items: [], hasMore: false, unread: 0, total: 0 };

export function markRead(page: NotificationPage, id: number | null, unreadOnly: boolean): NotificationPage {
  if (id === null) return { ...page, unread: 0, hasMore: unreadOnly ? false : page.hasMore, items: unreadOnly ? [] : page.items.map((item) => ({ ...item, read: true })) };

  const wasUnread = page.items.some((item) => item.id === id && !item.read);

  return {
    ...page,
    unread: Math.max(0, page.unread - (wasUnread ? 1 : 0)),
    items: unreadOnly ? page.items.filter((item) => item.id !== id) : page.items.map((item) => (item.id === id ? { ...item, read: true } : item)),
  };
}

export function appendPage(current: NotificationPage, next: NotificationPage): NotificationPage {
  const known = new Set(current.items.map((item) => item.id));

  return { ...next, items: [...current.items, ...next.items.filter((item) => !known.has(item.id))] };
}
