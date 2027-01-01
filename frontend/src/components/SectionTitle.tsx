import type { LucideIcon } from "lucide-react";

import { IconCircle } from "@/components/IconCircle";

export function SectionTitle({ icon, title, description }: { icon: LucideIcon; title: string; description?: string }) {
  return (
    <div className="flex items-center gap-3">
      <IconCircle icon={icon} className="size-10 [&_svg]:size-5" />
      <div className="min-w-0">
        <h2 className="font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
    </div>
  );
}
