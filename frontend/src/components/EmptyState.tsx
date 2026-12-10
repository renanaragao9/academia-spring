import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  size?: "default" | "compact";
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, size = "default", className }: EmptyStateProps) {
  const compact = size === "compact";

  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 text-center text-muted-foreground", compact ? "py-4" : "py-10", className)}>
      <Icon className={compact ? "size-8" : "size-12"} strokeWidth={1.5} aria-hidden />
      <p className={cn("font-medium text-foreground", compact ? "text-xs" : "text-sm")}>{title}</p>
      {description && <p className={compact ? "text-xs" : "text-sm"}>{description}</p>}
    </div>
  );
}
