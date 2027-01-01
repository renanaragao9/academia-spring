import { ChevronRight, CircleCheckBig } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/EmptyState";
import { IconCircle } from "@/components/IconCircle";
import { StatLinkCard } from "@/components/StatLinkCard";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getOverviewStats, getPanelContext } from "@/features/panel/server/panelServer";
import { attentionItems, financeNumbers, studentNumbers, type AttentionItem, type OverviewNumber } from "@/features/panel/utils/overview";
import { can } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils";

const TONES = { danger: "bg-destructive/15 text-destructive", warning: "bg-amber-500/15 text-amber-500" };

function AttentionList({ items }: { items: AttentionItem[] }) {
  return (
    <section className="flex flex-col gap-3" data-tour="overview-attention">
      <h2 className="font-semibold">Precisa de atenção</h2>
      <Card className="gap-0 py-0">
        {items.length === 0 ? (
          <EmptyState icon={CircleCheckBig} title="Nenhuma pendência" description="O que vencer ou atrasar aparece aqui." className="px-4 py-8" />
        ) : (
          <ul className="divide-y">
            {items.map(({ icon, label, hint, count, tone, href }) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-3 px-3 py-2.5 transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
                  <IconCircle icon={icon} className={cn("size-9 [&_svg]:size-4", TONES[tone])} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-semibold">{label}</span>
                    <span className="text-xs text-muted-foreground">{hint}</span>
                  </span>
                  <span className="text-lg font-bold tabular-nums">{count}</span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </section>
  );
}

function NumbersSection({ title, numbers }: { title: string; numbers: OverviewNumber[] }) {
  if (numbers.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-semibold">{title}</h2>
      <div className="grid grid-cols-2 gap-3">
        {numbers.map((number) => (
          <StatLinkCard key={number.href} {...number} />
        ))}
      </div>
    </section>
  );
}

export async function OverviewDashboard() {
  const { permissions } = await getPanelContext();
  const stats = await getOverviewStats(permissions);
  const hasCheckIns = can(permissions, "check-ins.view");
  const finance = financeNumbers(stats);
  const students = studentNumbers(stats, hasCheckIns);
  const hasNumbers = finance.length + students.length > 0;

  return (
    <div className={cn("grid gap-6", hasNumbers && "lg:grid-cols-2 lg:items-start")}>
      <AttentionList items={attentionItems(stats, hasCheckIns)} />
      {hasNumbers && (
        <div className="flex flex-col gap-6" data-tour="overview-cards">
          <NumbersSection title="Financeiro" numbers={finance} />
          <NumbersSection title="Alunos" numbers={students} />
        </div>
      )}
    </div>
  );
}

export function OverviewDashboardSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start" aria-hidden="true">
      <Skeleton className="h-72 w-full rounded-sm" />
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-20 w-full rounded-sm" />
        ))}
      </div>
    </div>
  );
}
