import { Cake, CalendarCheck, Footprints, PhoneOff, Ruler, UserCheck, UserPlus, UserX } from "lucide-react";

import { StatLinkCard as Stat, statHref } from "@/components/StatLinkCard";
import type { StudentStatFilter, StudentStats } from "@/features/student/utils/studentDisplay";

export function StudentStatsCards({ stats, active, search }: { stats: StudentStats; active: StudentStatFilter | null; search: string }) {
  const card = (filter: StudentStatFilter) => ({ href: statHref("/app/alunos", search, filter, active), active: active === filter });

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4" data-tour="list-stats">
      <Stat icon={UserCheck} label="Ativos" value={String(stats.active)} hint={`de ${stats.total} alunos`} {...card("ativos")} />
      <Stat icon={CalendarCheck} label="Presentes hoje" value={String(stats.presentToday)} hint="Fizeram check-in" {...card("presentes-hoje")} />
      <Stat icon={UserX} tone="danger" label="Inativos" value={String(stats.inactive)} hint="Acesso suspenso" {...card("inativos")} />
      <Stat icon={UserPlus} label="Novos no mês" value={String(stats.newThisMonth)} hint="Entraram neste mês" {...card("novos-mes")} />
      <Stat icon={Cake} label="Aniversariantes" value={String(stats.birthdays)} hint="Neste mês" {...card("aniversariantes")} />
      <Stat icon={PhoneOff} tone="warning" label="Sem contato" value={String(stats.noContact)} hint="Sem telefone nem e-mail" {...card("sem-contato")} />
      <Stat icon={Ruler} tone="warning" label="Sem medidas" value={String(stats.noMeasures)} hint="Falta peso ou altura" {...card("sem-medidas")} />
      <Stat icon={Footprints} tone="danger" label="Sumidos" value={String(stats.absent)} hint="14 dias ou mais sem vir" {...card("sumidos")} />
    </div>
  );
}
