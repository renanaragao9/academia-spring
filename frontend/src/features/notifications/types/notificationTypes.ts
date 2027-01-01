export type NotificationKind = "fee" | "chat" | "academy" | "sheet" | "assessment" | "birthday";

export interface AppNotification {
  id: number;
  kind: NotificationKind;
  title: string;
  description: string;
  href: string;
  createdAt: string;
  read: boolean;
}

export interface NotificationPage {
  items: AppNotification[];
  hasMore: boolean;
  unread: number;
  total: number;
}
