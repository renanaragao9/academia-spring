"use client";

import { Activity, CalendarCheck, CalendarDays, ChartNoAxesColumn, Clock, Flame, type LucideIcon } from "lucide-react";

import { ScreenTitle } from "@/features/AppStudent/components/ScreenTitle";
import { InfoNotice } from "@/components/InfoNotice";
import { EmptyState } from "@/components/EmptyState";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { shortDate } from "@/features/student/utils/studentInsights";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { MeasureTile } from "@/features/tablet/components/MeasureTile";
import { TrainingCalendar } from "@/features/tablet/components/TrainingCalendar";
import { encouragement, lastVisitLabel, measureChange, recentVisits, weekStreak } from "@/features/tablet/utils/tablet";
import { plural } from "@/lib/plural";

function Stat({ icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
      <IconCircle icon={icon} />
      <div className="flex min-w-0 flex-col-reverse">
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="text-xl leading-tight font-extrabold wrap-break-word">{value}</dd>
      </div>
    </div>
  );
}

export function ProgressScreen() {
  const { student, today } = useAppStudent();
  const { checkIns, assessments } = student;
  const visits = recentVisits(checkIns, today);
  const streak = weekStreak(checkIns, today);
  const [latest, previous] = assessments;

  return (
    <div className="flex flex-col gap-5">
      <ScreenTitle icon={ChartNoAxesColumn} title="Sua evolução" subtitle={encouragement(visits, streak)} />

      <dl className="grid grid-cols-2 gap-3">
        <div className="col-span-2 flex items-center gap-4 rounded-xl bg-brand p-5 text-brand-foreground">
          <IconCircle icon={CalendarCheck} tone="inverted" size="lg" />
          <div className="flex min-w-0 flex-col-reverse">
            <dt className="font-medium">nos últimos 30 dias</dt>
            <dd className="text-3xl leading-tight font-extrabold">{plural(visits, "treino")}</dd>
          </div>
        </div>
        <Stat icon={Flame} label={streak === 1 ? "Seguida treinando" : "Seguidas treinando"} value={plural(streak, "semana")} />
        <Stat icon={Clock} label="Último treino" value={lastVisitLabel(checkIns, today)} />
      </dl>

      <section aria-labelledby="visits-title" className="flex flex-col gap-4 rounded-xl border bg-card p-4">
        <h2 id="visits-title" className="flex items-center gap-4 text-lg font-bold">
          <IconCircle icon={CalendarDays} /> Seus dias de treino
        </h2>
        <TrainingCalendar checkIns={checkIns} today={today} />
      </section>

      <section aria-labelledby="measures-title" className="flex flex-col gap-4 rounded-xl border bg-card p-4">
        <div className="flex items-center gap-4">
          <IconCircle icon={Activity} />
          <div className="min-w-0">
            <h2 id="measures-title" className="text-lg leading-tight font-bold">
              Suas medidas
            </h2>
            {latest && (
              <p className="text-sm text-muted-foreground">
                Avaliação de {shortDate(latest.date)}
                {previous && `, comparada com ${shortDate(previous.date)}`}
              </p>
            )}
          </div>
        </div>
        {latest && latest.measures.length > 0 ? (
          <>
            <dl className="grid gap-3 sm:grid-cols-2">
              {latest.measures.map((measure, index) => (
                <MeasureTile key={index} measure={measure} change={measureChange(measure, previous)} />
              ))}
            </dl>
            {!previous && <InfoNotice message="Na próxima avaliação, você vê aqui o que mudou." />}
          </>
        ) : (
          <EmptyState icon={Activity} title="Nenhuma medida registrada" description="Peça uma avaliação ao professor." />
        )}
      </section>
    </div>
  );
}
