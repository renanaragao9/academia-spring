import { AlertTriangle, Banknote, CalendarClock, HandCoins, Wallet } from "lucide-react";

import { PanelFrame, PreviewStat } from "@/features/site/components/previews/PreviewFrames";
import { cn } from "@/lib/utils";

const STATUS = {
  paid: { label: "Paga", className: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  pending: { label: "Pendente", className: "bg-amber-500/15 text-amber-700 dark:text-amber-400" },
  late: { label: "Atrasada", className: "bg-destructive/15 text-destructive" },
};

const ROWS = [
  { initials: "ML", name: "Marina Lopes", detail: "Mensal · vence 15/01", amount: "R$ 110", status: STATUS.paid },
  { initials: "RL", name: "Rafael Lima", detail: "Trimestral · vence 20/01", amount: "R$ 300", status: STATUS.pending },
  { initials: "CS", name: "Camila Souza", detail: "Mensal · venceu 08/01", amount: "R$ 110", status: STATUS.late },
  { initials: "DA", name: "Diego Alves", detail: "Mensal · vence 15/01", amount: "R$ 110", status: STATUS.paid },
];

export function FeesPreview({ className }: { className?: string }) {
  return (
    <PanelFrame label="Exemplo da tela de mensalidades: totais do mês e situação de cada aluno" icon={Banknote} title="Mensalidades" className={className}>
      <div className="grid grid-cols-2 gap-2.5">
        <PreviewStat icon={AlertTriangle} label="Atrasadas" value="3" tone="danger" />
        <PreviewStat icon={CalendarClock} label="Vencem em 7 dias" value="8" tone="warning" />
        <PreviewStat icon={HandCoins} label="A receber" value="R$ 1.430" />
        <PreviewStat icon={Wallet} label="Recebido no mês" value="R$ 8.940" />
      </div>
      <ul className="mt-3 divide-y rounded-sm border bg-card">
        {ROWS.map(({ initials, name, detail, amount, status }) => (
          <li key={name} className="flex items-center gap-3 px-3 py-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-bold">{initials}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold">{name}</span>
              <span className="block truncate text-xs text-muted-foreground">{detail}</span>
            </span>
            <span className="text-sm font-bold tabular-nums">{amount}</span>
            <span className={cn("w-19 shrink-0 rounded-full py-0.5 text-center text-xs font-bold", status.className)}>{status.label}</span>
          </li>
        ))}
      </ul>
    </PanelFrame>
  );
}
