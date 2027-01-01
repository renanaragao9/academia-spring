import { ChevronRight, CircleCheckBig, TriangleAlert, Users, Wallet, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/EmptyState";
import { IconCircle } from "@/components/IconCircle";
import { SectionTitle } from "@/components/SectionTitle";
import { StatLinkCard } from "@/components/StatLinkCard";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardInsights } from "@/features/panel/components/DashboardInsights";
import { getOverview, getPanelContext } from "@/features/panel/server/panelServer";
import { attentionItems, financeNumbers, studentNumbers, type AttentionItem, type OverviewNumber } from "@/features/panel/utils/overview";
import { can } from "@/lib/auth/permissions";
import { cn } from "@/lib/utils";

const TONES = { danger: "bg-destructive/15 text-destructive", warning: "bg-amber-500/15 text-amber-500" };

function AttentionList({ items }: { items: AttentionItem[] }) {
  return (
    <section className="flex flex-col gap-3" data-tour="overview-attention">
      <SectionTitle icon={TriangleAlert} title="Precisa de atenção" />
      <Card className="flex-1 gap-0 py-0">
        {items.length === 0 ? (
          <EmptyState icon={CircleCheckBig} title="Nenhuma pendência" description="O que vencer ou atrasar aparece aqui." className="flex-1 px-4 py-8" />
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

function NumbersSection({ icon, title, numbers }: { icon: LucideIcon; title: string; numbers: OverviewNumber[] }) {
  if (numbers.length === 0) return null;

  return (
    <section className="flex flex-col gap-3">
      <SectionTitle icon={icon} title={title} />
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
  const { stats, records, attendance, today } = await getOverview(permissions);
  const hasCheckIns = can(permissions, "check-ins.view");
  const finance = financeNumbers(stats);
  const students = studentNumbers(stats, hasCheckIns);
  const hasNumbers = finance.length + students.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <div className={cn("grid gap-6", hasNumbers && "lg:grid-cols-2")}>
        <AttentionList items={attentionItems(stats, hasCheckIns)} />
        {hasNumbers && (
          <div className="flex flex-col gap-6" data-tour="overview-cards">
            <NumbersSection icon={Wallet} title="Financeiro" numbers={finance} />
            <NumbersSection icon={Users} title="Alunos" numbers={students} />
          </div>
        )}
      </div>
      <DashboardInsights records={records} attendance={attendance} today={today} />
    </div>
  );
}

export function OverviewDashboardSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-2" aria-hidden="true">
      <Skeleton className="h-72 w-full rounded-sm lg:h-full" />
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-20 w-full rounded-sm" />
        ))}
      </div>
    </div>
  );
}
