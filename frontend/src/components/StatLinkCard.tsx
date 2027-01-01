import Link from "next/link";
import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function statHref(base: string, search: string, filter: string, active: string | null): string {
  const query = new URLSearchParams();
  if (search) query.set("search", search);
  if (active !== filter) query.set("filtro", filter);
  const text = query.toString();

  return `${base}${text ? `?${text}` : ""}`;
}

export function StatLinkCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
  href,
  active,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  hint: string;
  tone?: "danger" | "warning";
  href: string;
  active?: boolean;
}) {
  return (
    <Link href={href} aria-pressed={active} className="rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <Card className={cn("h-full rounded-sm py-0 transition-colors hover:border-brand", active && "border-brand bg-brand/5")}>
        <CardContent className="flex items-center gap-2 px-2.5 py-3 sm:gap-3 sm:px-3">
          <span
            className={cn(
              "flex size-8 shrink-0 sm:size-9 items-center justify-center rounded-full bg-brand/15 text-brand",
              tone === "danger" && "bg-destructive/15 text-destructive",
              tone === "warning" && "bg-amber-500/15 text-amber-500",
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-xs text-muted-foreground sm:truncate">{label}</span>
            <span className={cn("truncate text-lg font-bold leading-tight", value.length > 6 && "max-sm:text-sm")}>{value}</span>
            <span className="text-[11px] text-muted-foreground sm:truncate">{hint}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
