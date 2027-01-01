import { describe, expect, it } from "vitest";

import { appendPage, markRead } from "@/features/notifications/utils/pages";

const item = (id: number, read = false) => ({ id, kind: "fee" as const, title: "", description: "", href: "/", createdAt: "2027-01-01T10:00:00", read });
const page = { items: [item(3), item(2)], hasMore: true, unread: 2, total: 3 };

describe("notificações", () => {
  it("marca como lida em cada aba", () => {
    expect(markRead(page, 3, false).items.map(({ read }) => read)).toEqual([true, false]);
    expect(markRead(page, 3, true).items.map(({ id }) => id)).toEqual([2]);
    expect(markRead(page, 3, true).unread).toBe(1);
    expect(markRead(page, null, true)).toMatchObject({ items: [], unread: 0, hasMore: false });
  });

  it("junta a próxima página sem repetir", () => {
    expect(appendPage(page, { ...page, items: [item(2), item(1)], hasMore: false }).items.map(({ id }) => id)).toEqual([3, 2, 1]);
  });
});
