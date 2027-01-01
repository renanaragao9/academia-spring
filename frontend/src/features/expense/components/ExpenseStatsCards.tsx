import { AlertTriangle, CalendarClock, CheckCircle2, Clock, HandCoins, Wallet } from "lucide-react";

import { StatLinkCard as Stat, statHref } from "@/components/StatLinkCard";
import type { ExpenseStatFilter, ExpenseStats } from "@/features/expense/utils/expenseDisplay";
import { formatBrl } from "@/lib/numbers";

export function ExpenseStatsCards({ stats, active, search }: { stats: ExpenseStats; active: ExpenseStatFilter | null; search: string }) {
  const card = (filter: ExpenseStatFilter) => ({ href: statHref("/app/despesas", search, filter, active), active: active === filter });

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6" data-tour="list-stats">
      <Stat icon={AlertTriangle} tone="danger" label="Atrasadas" value={String(stats.overdueCount)} hint={formatBrl(stats.overdueAmount)} {...card("atrasadas")} />
      <Stat icon={CalendarClock} tone="warning" label="Vencem em 7 dias" value={String(stats.dueSoonCount)} hint="Pagar em breve" {...card("vencendo")} />
      <Stat icon={Clock} label="Pendentes" value={String(stats.pendingCount)} hint="Aguardando pagamento" {...card("pendentes")} />
      <Stat icon={Wallet} label="A pagar" value={formatBrl(stats.toPayAmount)} hint="Pendentes + atrasadas" {...card("pendentes")} />
      <Stat icon={CheckCircle2} label="Pagas no mês" value={String(stats.paidMonthCount)} hint="Mês atual" {...card("pagas-mes")} />
      <Stat icon={HandCoins} label="Pago no mês" value={formatBrl(stats.paidMonthAmount)} hint="Mês atual" {...card("pagas-mes")} />
    </div>
  );
}
