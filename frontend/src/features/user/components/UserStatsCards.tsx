import { Clock, ShieldCheck, UserCheck, UserRoundX, UserX, UserCog } from "lucide-react";

import { StatLinkCard as Stat, statHref } from "@/components/StatLinkCard";
import type { UserStatFilter, UserStats } from "@/features/user/utils/userDisplay";

export function UserStatsCards({ stats, active, search }: { stats: UserStats; active: UserStatFilter | null; search: string }) {
  const card = (filter: UserStatFilter) => ({ href: statHref("/app/usuarios", search, filter, active), active: active === filter });

  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6" data-tour="list-stats">
      <Stat icon={UserCheck} label="Ativos" value={String(stats.active)} hint={`de ${stats.total} usuários`} {...card("ativos")} />
      <Stat icon={UserX} tone="danger" label="Inativos" value={String(stats.inactive)} hint="Sem acesso ao sistema" {...card("inativos")} />
      <Stat icon={ShieldCheck} label="Administradores" value={String(stats.admins)} hint="Acesso total" {...card("admins")} />
      <Stat icon={UserCog} tone="warning" label="Sem perfil" value={String(stats.noRole)} hint="Sem permissões definidas" {...card("sem-perfil")} />
      <Stat icon={UserRoundX} tone="warning" label="Nunca acessaram" value={String(stats.neverLoggedIn)} hint="Nenhum login ainda" {...card("nunca")} />
      <Stat icon={Clock} label="Ativos na semana" value={String(stats.activeThisWeek)} hint="Login nos últimos 7 dias" {...card("semana")} />
    </div>
  );
}
