import { CalendarClock, CalendarPlus, CalendarX, CheckCircle2, MessageSquareText, PauseCircle } from "lucide-react";

import { StatLinkCard as Stat, statHref } from "@/components/StatLinkCard";
import type { AssessmentStatFilter, AssessmentStats } from "@/features/assessment/utils/assessmentDisplay";

export function AssessmentStatsCards({ stats, active, search }: { stats: AssessmentStats; active: AssessmentStatFilter | null; search: string }) {
  const card = (filter: AssessmentStatFilter) => ({ href: statHref("/app/avaliacoes", search, filter, active), active: active === filter });

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6" data-tour="list-stats">
      <Stat icon={CheckCircle2} label="Ativas" value={String(stats.active)} hint={`de ${stats.total} avaliações`} {...card("ativas")} />
      <Stat icon={PauseCircle} label="Inativas" value={String(stats.inactive)} hint="Fora de uso" {...card("inativas")} />
      <Stat icon={CalendarClock} tone="warning" label="Reavaliar em 7 dias" value={String(stats.expiringSoon)} hint="Agendar reavaliação" {...card("vencendo")} />
      <Stat icon={CalendarX} tone="danger" label="Reavaliação atrasada" value={String(stats.expired)} hint="Ativas com prazo vencido" {...card("vencidas")} />
      <Stat icon={CalendarPlus} label="Novas no mês" value={String(stats.newThisMonth)} hint="Início neste mês" {...card("novas-mes")} />
      <Stat icon={MessageSquareText} label="Com observações" value={String(stats.withNotes)} hint="Têm anotações" {...card("com-observacoes")} />
    </div>
  );
}
