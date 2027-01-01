import { CalendarClock, CalendarPlus, CalendarX, CheckCircle2, Infinity as InfinityIcon, PauseCircle } from "lucide-react";

import { StatLinkCard as Stat, statHref } from "@/components/StatLinkCard";
import type { SheetStatFilter, SheetStats } from "@/features/training-sheet/utils/trainingSheetDisplay";

export function SheetStatsCards({ stats, active, search }: { stats: SheetStats; active: SheetStatFilter | null; search: string }) {
  const card = (filter: SheetStatFilter) => ({ href: statHref("/app/fichas", search, filter, active), active: active === filter });

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6" data-tour="list-stats">
      <Stat icon={CheckCircle2} label="Ativas" value={String(stats.active)} hint={`de ${stats.total} fichas`} {...card("ativas")} />
      <Stat icon={PauseCircle} label="Inativas" value={String(stats.inactive)} hint="Fora de uso" {...card("inativas")} />
      <Stat icon={CalendarClock} tone="warning" label="Vencem em 7 dias" value={String(stats.expiringSoon)} hint="Preparar renovação" {...card("vencendo")} />
      <Stat icon={CalendarX} tone="danger" label="Vencidas" value={String(stats.expired)} hint="Ativas com prazo vencido" {...card("vencidas")} />
      <Stat icon={CalendarPlus} label="Novas no mês" value={String(stats.newThisMonth)} hint="Início neste mês" {...card("novas-mes")} />
      <Stat icon={InfinityIcon} label="Sem data de fim" value={String(stats.noEnd)} hint="Ativas sem prazo" {...card("sem-fim")} />
    </div>
  );
}
