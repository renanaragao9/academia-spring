import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { IconCircle } from "@/features/tablet/components/IconCircle";

interface ScreenTitleProps {
  icon: LucideIcon;
  title: ReactNode;
  subtitle?: ReactNode;
  aside?: ReactNode;
}

export function ScreenTitle({ icon, title, subtitle, aside }: ScreenTitleProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-card p-4">
      <IconCircle icon={icon} />
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl leading-tight font-extrabold tracking-tight wrap-anywhere">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground first-letter:uppercase">{subtitle}</p>}
      </div>
      {aside}
    </div>
  );
}
