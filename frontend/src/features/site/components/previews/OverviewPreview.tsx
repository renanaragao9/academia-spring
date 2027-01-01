import { Activity, Banknote, CalendarCheck, ClipboardList, Footprints, HandCoins, LayoutDashboard, UserCheck, Wallet, type LucideIcon } from "lucide-react";

import { IconCircle } from "@/components/IconCircle";
import { PanelFrame, PreviewStat } from "@/features/site/components/previews/PreviewFrames";

const ATTENTION: [icon: LucideIcon, label: string, count: number][] = [
  [Banknote, "Mensalidades atrasadas", 3],
  [ClipboardList, "Fichas vencendo", 5],
  [Activity, "Reavaliações atrasadas", 2],
  [Footprints, "Alunos sumidos", 4],
];

const WEEK: [day: string, height: string][] = [
  ["Seg", "h-22"],
  ["Ter", "h-18"],
  ["Qua", "h-20"],
  ["Qui", "h-15"],
  ["Sex", "h-13"],
  ["Sáb", "h-8"],
];

export function OverviewPreview({ className }: { className?: string }) {
  return (
    <PanelFrame label="Exemplo da visão geral: pendências do dia, valores do mês e check-ins por dia da semana" icon={LayoutDashboard} title="Visão geral" className={className}>
      <div className="grid grid-cols-2 gap-2.5">
        <PreviewStat icon={Wallet} label="Recebido no mês" value="R$ 8.940" />
        <PreviewStat icon={HandCoins} label="A receber" value="R$ 1.430" />
        <PreviewStat icon={UserCheck} label="Alunos ativos" value="128" />
        <PreviewStat icon={CalendarCheck} label="Presentes hoje" value="41" />
      </div>
      <div className="mt-4 grid grid-cols-[1fr_1.25fr] gap-2.5">
        <div className="flex flex-col gap-2 rounded-sm border bg-card p-2.5">
          <span className="text-xs text-muted-foreground">Check-ins na semana</span>
          <div className="mt-auto flex items-end gap-1.5">
            {WEEK.map(([day, height]) => (
              <span key={day} className="flex flex-1 flex-col items-center gap-1">
                <span className={`w-full rounded-t-sm bg-brand ${height}`} />
                <span className="text-[10px] text-muted-foreground">{day}</span>
              </span>
            ))}
          </div>
        </div>
        <ul className="divide-y rounded-sm border bg-card">
          {ATTENTION.map(([icon, label, count]) => (
            <li key={label} className="flex items-center gap-2.5 px-2.5 py-2 text-sm">
              <IconCircle icon={icon} className="size-7 bg-amber-500/15 text-amber-500 [&_svg]:size-3.5" />
              <span className="min-w-0 flex-1 truncate font-medium">{label}</span>
              <span className="font-bold tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      </div>
    </PanelFrame>
  );
}
