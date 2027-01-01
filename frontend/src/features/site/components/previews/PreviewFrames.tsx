import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { IconCircle } from "@/components/IconCircle";
import { cn } from "@/lib/utils";

interface FrameProps {
  label: string;
  className?: string;
  children: ReactNode;
}

export function PhoneFrame({ label, className, children }: FrameProps) {
  return (
    <div role="img" aria-label={label} className={cn("w-72 max-w-full overflow-hidden rounded-[2.25rem] border-8 border-neutral-900 bg-background text-foreground shadow-2xl shadow-black/30 dark:border-neutral-700", className)}>
      {children}
    </div>
  );
}

export function TabletFrame({ label, className, children }: FrameProps) {
  return (
    <div role="img" aria-label={label} className={cn("w-full overflow-hidden rounded-3xl border-10 border-neutral-900 bg-background text-foreground shadow-2xl shadow-black/30 dark:border-neutral-700", className)}>
      {children}
    </div>
  );
}

export function PanelFrame({ label, icon, title, className, children }: FrameProps & { icon: LucideIcon; title: string }) {
  return (
    <div role="img" aria-label={label} className={cn("w-full overflow-hidden rounded-lg border bg-background text-foreground shadow-2xl shadow-black/20", className)}>
      <div className="flex items-center gap-3 border-b bg-card px-4 py-3">
        <IconCircle icon={icon} className="size-8 [&_svg]:size-4" />
        <span className="font-semibold">{title}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

const TONES = { danger: "bg-destructive/15 text-destructive", warning: "bg-amber-500/15 text-amber-500", brand: "bg-brand/15 text-brand" };

export type PreviewTone = keyof typeof TONES;

interface PreviewStatProps {
  icon: LucideIcon;
  label: string;
  value: string;
  tone?: PreviewTone;
}

export function PreviewStat({ icon, label, value, tone = "brand" }: PreviewStatProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-sm border bg-card p-2.5">
      <IconCircle icon={icon} className={cn("size-8 [&_svg]:size-4", TONES[tone])} />
      <span className="flex min-w-0 flex-col">
        <span className="truncate text-xs text-muted-foreground">{label}</span>
        <span className="truncate leading-tight font-bold tabular-nums">{value}</span>
      </span>
    </div>
  );
}
