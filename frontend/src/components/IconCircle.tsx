import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function IconCircle({ icon: Icon, className }: { icon: LucideIcon; className: string }) {
  return (
    <span className={cn("flex shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand", className)}>
      <Icon aria-hidden="true" />
    </span>
  );
}
