import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface CardStatProps {
  label: string;
  value: ReactNode;
  className?: string;
}

export function CardStat({ label, value, className }: CardStatProps) {
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="wrap-break-word font-semibold">{value}</span>
    </div>
  );
}

export function CardStatGrid({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3 text-sm">{children}</div>;
}
