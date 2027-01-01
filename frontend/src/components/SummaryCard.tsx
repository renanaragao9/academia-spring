import type { LucideIcon } from "lucide-react";

import { IconCircle } from "@/components/IconCircle";
import { cn } from "@/lib/utils";

const LONG_VALUE = 16;

interface SummaryCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  isLate?: boolean;
}

export function SummaryCard({ icon, label, value, hint, isLate = false }: SummaryCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-sm border bg-card p-4">
      <IconCircle icon={icon} className={cn("size-12 [&_svg]:size-5", isLate && "bg-destructive/15 text-destructive")} />
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={cn("leading-tight font-bold wrap-break-word tabular-nums", value.length > LONG_VALUE ? "text-lg" : "text-2xl")}>{value}</p>
        <p className={cn("text-xs text-muted-foreground", isLate && "text-destructive")}>{hint}</p>
      </div>
    </div>
  );
}
