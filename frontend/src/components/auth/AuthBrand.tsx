import { Dumbbell } from "lucide-react";

import { APP_NAME } from "@/lib/appName";
import { cn } from "@/lib/utils";

export function AuthBrand({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-brand text-brand-foreground">
        <Dumbbell className="size-6" aria-hidden="true" />
      </span>
      <span className="text-xl font-bold tracking-tight">{APP_NAME}</span>
    </div>
  );
}
