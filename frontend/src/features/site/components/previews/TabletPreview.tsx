import { ArrowRight, CalendarDays, ChartNoAxesColumn, Check, Dumbbell, MapPinCheck, Package, type LucideIcon } from "lucide-react";

import { IconCircle } from "@/components/IconCircle";
import { TabletFrame } from "@/features/site/components/previews/PreviewFrames";
import { cn } from "@/lib/utils";

const WEEK = [
  { label: "Seg", day: 11, isDone: true },
  { label: "Ter", day: 12, isDone: true },
  { label: "Qua", day: 13, isDone: false },
  { label: "Qui", day: 14, isDone: true },
  { label: "Hoje", day: 15, isToday: true },
  { label: "Sáb", day: 16 },
  { label: "Dom", day: 17 },
];

const SHORTCUTS: [icon: LucideIcon, title: string, description: string][] = [
  [Dumbbell, "Treino", "Hipertrofia"],
  [ChartNoAxesColumn, "Evolução", "Medidas"],
  [Package, "Meu plano", "Mensal"],
];

export function TabletPreview({ className }: { className?: string }) {
  return (
    <TabletFrame label="Exemplo do totem: botão de check-in, semana do aluno e atalhos para treino, evolução e plano" className={className}>
      <div className="flex flex-col gap-3 p-4 sm:gap-4 sm:p-6">
        <div>
          <p className="text-xl leading-tight font-extrabold tracking-tight sm:text-3xl">Boa noite, Marina</p>
          <p className="text-sm text-muted-foreground">Sexta-feira, 15 de janeiro</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          <div className="flex items-center gap-3 rounded-xl bg-brand p-4 text-brand-foreground sm:min-h-36">
            <IconCircle icon={MapPinCheck} className="size-12 bg-brand-foreground text-brand [&_svg]:size-6" />
            <span className="min-w-0 flex-1">
              <span className="block text-lg leading-tight font-extrabold sm:text-xl">Fazer check-in</span>
              <span className="block text-xs font-medium sm:text-sm">Toque para marcar que você veio hoje</span>
            </span>
            <ArrowRight className="size-5 shrink-0" />
          </div>
          <div className="flex flex-col justify-center gap-3 rounded-xl border bg-card p-4">
            <div className="flex items-center gap-2.5">
              <IconCircle icon={CalendarDays} className="size-9 [&_svg]:size-4" />
              <span>
                <span className="block leading-tight font-extrabold">Sua semana</span>
                <span className="block text-xs text-muted-foreground">3 treinos · 6 semanas seguidas</span>
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {WEEK.map(({ label, day, isDone, isToday }) => (
                <span key={label} className="flex flex-col items-center gap-1">
                  <span className={cn("flex aspect-square w-full max-w-9 items-center justify-center rounded-full border-2 text-[11px] font-bold", isDone ? "border-brand bg-brand text-brand-foreground" : isToday ? "border-brand" : "border-transparent bg-muted text-muted-foreground")}>{isDone ? <Check className="size-3.5" strokeWidth={3} /> : day}</span>
                  <span className={cn("text-[10px] font-semibold", !isToday && "text-muted-foreground")}>{label}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {SHORTCUTS.map(([icon, title, description]) => (
            <span key={title} className="flex min-w-0 items-center gap-2.5 rounded-xl border bg-card p-2.5 max-sm:flex-col max-sm:text-center">
              <IconCircle icon={icon} className="size-9 [&_svg]:size-4" />
              <span className="min-w-0 max-sm:w-full">
                <span className="block truncate text-sm leading-tight font-extrabold">{title}</span>
                <span className="block truncate text-xs text-muted-foreground">{description}</span>
              </span>
            </span>
          ))}
        </div>
      </div>
    </TabletFrame>
  );
}
