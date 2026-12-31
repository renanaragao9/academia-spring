import { Activity, CalendarCheck, CalendarDays, Check, Clock, Flame, Minus, Percent, Ruler, TrendingDown, TrendingUp, Weight, type LucideIcon } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { shortDate } from "@/features/student/utils/studentInsights";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import type { TabletMeasure, TabletStudent } from "@/features/tablet/types/tabletTypes";
import { changeLabel, lastVisitLabel, measureChange, recentVisits, trainingWeeks, WEEKDAYS, weekStreak } from "@/features/tablet/utils/tablet";
import { formatDecimal } from "@/lib/numbers";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

const CALENDAR_WEEKS = 4;
const UNIT_ICONS: Record<string, LucideIcon> = { kg: Weight, cm: Ruler, m: Ruler, "%": Percent };

function encouragement(visits: number, streak: number): string {
  if (visits === 0) return "Faça seu check-in para começar a marcar seus treinos.";
  if (streak > 1) return `Você treina toda semana há ${streak} semanas. Continue assim!`;

  return "Cada treino conta. Continue assim!";
}

function StatTile({ icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-xl bg-card px-5 py-4">
      <IconCircle icon={icon} />
      <div className="flex min-w-0 flex-col-reverse">
        <dt className="font-medium text-foreground/75">{label}</dt>
        <dd className="text-2xl leading-tight font-extrabold wrap-break-word">{value}</dd>
      </div>
    </div>
  );
}

function MeasureTile({ measure, change }: { measure: TabletMeasure; change: number | null }) {
  const ChangeIcon = change === 0 ? Minus : change !== null && change > 0 ? TrendingUp : TrendingDown;

  return (
    <div className="flex items-start gap-4 rounded-xl bg-background p-4">
      <IconCircle icon={UNIT_ICONS[measure.unit?.trim().toLowerCase() ?? ""] ?? Activity} />
      <div className="min-w-0">
        <dt className="font-medium text-foreground/75 wrap-break-word">{measure.name}</dt>
        <dd className="text-3xl leading-tight font-extrabold wrap-anywhere">
          {formatDecimal(measure.value)} {measure.unit && <span className="text-xl font-bold">{measure.unit}</span>}
        </dd>
        {change !== null && (
          <dd className="flex items-center gap-2 font-medium">
            <ChangeIcon className="size-5 shrink-0 text-brand" aria-hidden="true" /> {changeLabel(change, measure.unit)}
          </dd>
        )}
      </div>
    </div>
  );
}

export function ProgressScreen({ student, today }: { student: TabletStudent; today: string }) {
  const { checkIns, assessments } = student;
  const streak = weekStreak(checkIns, today);
  const visits = recentVisits(checkIns, today);
  const [latest, previous] = assessments;

  return (
    <div className="flex min-h-full flex-col gap-5">
      <div className="flex flex-col gap-1">
        <h1 className="text-4xl font-extrabold tracking-tight">Sua evolução</h1>
        <p className="text-xl font-medium text-foreground/75">{encouragement(visits, streak)}</p>
      </div>

      <dl className="grid gap-4 sm:grid-cols-3">
        <StatTile icon={CalendarCheck} label="Nos últimos 30 dias" value={plural(visits, "treino")} />
        <StatTile icon={Flame} label="Seguidas treinando" value={plural(streak, "semana")} />
        <StatTile icon={Clock} label="Último treino" value={lastVisitLabel(checkIns, today)} />
      </dl>

      <div className="grid flex-1 gap-4 portrait:content-start landscape:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <section aria-labelledby="visits-title" className="flex flex-col gap-4 rounded-xl bg-card p-5">
          <h2 id="visits-title" className="flex items-center gap-4 text-2xl font-extrabold">
            <IconCircle icon={CalendarDays} /> Seus dias de treino
          </h2>
          <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center gap-2">
            <div className="grid grid-cols-7 text-center font-bold text-foreground/75" aria-hidden="true">
              {WEEKDAYS.map((weekday) => (
                <span key={weekday}>{weekday}</span>
              ))}
            </div>
            <ol className="grid grid-cols-7 justify-items-center gap-y-2">
              {trainingWeeks(checkIns, today, CALENDAR_WEEKS).map((day) => (
                <li
                  key={day.date}
                  aria-label={`${shortDate(day.date)}${day.isDone ? ", treinou" : ""}${day.isToday ? ", hoje" : ""}`}
                  className={cn("flex size-10 items-center justify-center rounded-full border-2 border-transparent text-lg font-bold tabular-nums", day.isDone ? "bg-brand text-brand-foreground" : day.isFuture ? "text-foreground/40" : "bg-background text-foreground/75", day.isToday && !day.isDone && "border-brand text-foreground")}
                >
                  {day.isDone ? <Check className="size-6" strokeWidth={3} aria-hidden="true" /> : Number(day.date.slice(8))}
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section aria-labelledby="measures-title" className="flex flex-col gap-4 rounded-xl bg-card p-5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h2 id="measures-title" className="flex items-center gap-4 text-2xl font-extrabold">
              <IconCircle icon={Activity} /> Suas medidas
            </h2>
            {latest && (
              <p className="font-medium text-foreground/75">
                Avaliação de {shortDate(latest.date)}
                {previous && `, comparada com ${shortDate(previous.date)}`}
              </p>
            )}
          </div>
          {latest && latest.measures.length > 0 ? (
            <>
              <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,14rem),1fr))] gap-3">
                {latest.measures.map((measure, index) => (
                  <MeasureTile key={index} measure={measure} change={measureChange(measure, previous)} />
                ))}
              </dl>
              {!previous && <p className="text-lg font-medium text-foreground/75">Na próxima avaliação, você vê aqui o que mudou.</p>}
            </>
          ) : (
            <EmptyState icon={Activity} title="Nenhuma medida registrada" description="Peça uma avaliação ao professor." className="my-auto [&_p]:text-lg" />
          )}
        </section>
      </div>
    </div>
  );
}
