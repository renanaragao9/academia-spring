"use client";

import { usePathname } from "next/navigation";

import { useActivity } from "@/features/usage/hooks/useActivity";
import type { UsageEvent } from "@/features/usage/types/usageTypes";
import { normalizePath } from "@/features/usage/utils/usage";
import { api } from "@/lib/api/client";

const MAX_BATCH = 100;
const CLICKABLE = "button[data-variant], a[data-variant], [role=menuitem], [role=tab]";

const queue: UsageEvent[] = [];

function flush(): void {
  if (queue.length === 0) return;
  void api("usage", { method: "POST", json: { events: queue.splice(0, MAX_BATCH) }, keepalive: true }).catch(() => undefined);
}

export function UsageTracker() {
  useActivity({
    screen: normalizePath(usePathname()),
    selector: () => CLICKABLE,
    onView: (path) => queue.push({ type: "VIEW", path, seconds: 0 }),
    onClick: (path, label) => queue.push({ type: "CLICK", path, label, seconds: 0 }),
    onTime: (path, seconds) => queue.push({ type: "TIME", path, seconds }),
    onFlush: flush,
  });

  return null;
}
