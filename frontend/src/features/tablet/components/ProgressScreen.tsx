import { Activity, CalendarCheck, CalendarDays, Clock, Flame, type LucideIcon } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { shortDate } from "@/features/student/utils/studentInsights";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { MeasureTile } from "@/features/tablet/components/MeasureTile";
import { TrainingCalendar } from "@/features/tablet/components/TrainingCalendar";
import type { TabletStudent } from "@/features/tablet/types/tabletTypes";
import { encouragement, lastVisitLabel, measureChange, recentVisits, weekStreak } from "@/features/tablet/utils/tablet";
import { plural } from "@/lib/plural";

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
          <TrainingCalendar checkIns={checkIns} today={today} />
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
