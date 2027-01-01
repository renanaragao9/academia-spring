import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { IconCircle } from "@/components/IconCircle";
import { cn } from "@/lib/utils";

interface ProfileCardProps {
  label: string;
  icon: LucideIcon;
  iconClassName?: string;
  borderClassName: string;
  eyebrow?: string;
  title: ReactNode;
  detail: string;
  action?: ReactNode;
  tour?: string;
  children?: ReactNode;
}

export function ProfileCard({ label, icon, iconClassName, borderClassName, eyebrow, title, detail, action, tour, children }: ProfileCardProps) {
  return (
    <section className={cn("flex flex-col justify-center gap-3 rounded-sm border border-l-4 bg-card p-4", borderClassName)} aria-label={label} data-tour={tour}>
      <div className="flex flex-wrap items-center gap-4">
        <IconCircle icon={icon} className={cn("size-12 [&_svg]:size-5", iconClassName)} />
        <div className="min-w-0 flex-1 basis-48">
          {eyebrow && <p className="text-xs text-muted-foreground">{eyebrow}</p>}
          <h2 className="flex items-center gap-2 text-lg font-bold">{title}</h2>
          <p className="text-sm wrap-break-word whitespace-pre-line text-muted-foreground">{detail}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
