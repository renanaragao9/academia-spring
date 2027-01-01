import { Activity, CalendarCheck, Check, ChevronDown, Clock, Dumbbell, Flag, ListChecks, Pause, Play, Repeat, SkipForward, Timer, Undo2, type LucideIcon } from "lucide-react";

import { EmptyState } from "@/components/EmptyState";
import { IconCircle } from "@/components/IconCircle";
import { SectionTitle } from "@/components/SectionTitle";
import { SummaryCard } from "@/components/SummaryCard";
import { Badge } from "@/components/ui/badge";
import { logDescription, type WorkoutLog, type WorkoutSession } from "@/features/training-sheet/utils/workoutSessions";
import { formatDecimal } from "@/lib/numbers";
import { plural } from "@/lib/plural";

const day = (value: string) => `${value.slice(8, 10)}/${value.slice(5, 7)}/${value.slice(0, 4)}`;

const time = (value: string) => value.slice(11, 16);

const SOURCES = { APP: "App", TOTEM: "Totem" };

const LOG_ICONS: Record<WorkoutLog["type"], LucideIcon> = { START: Play, SERIES: Check, UNDO: Undo2, REST_SKIP: SkipForward, PAUSE: Pause };

const duration = (session: WorkoutSession) => Math.round((Date.parse(session.endedAt) - Date.parse(session.startedAt)) / 60_000);

function Session({ session, isOpen }: { session: WorkoutSession; isOpen: boolean }) {
  const finished = session.exercises.filter(({ done, total }) => done >= total).length;
  const facts = [
    { icon: Timer, label: "Duração", value: `${duration(session)} min` },
    { icon: ListChecks, label: "Exercícios feitos", value: `${finished} de ${session.exercises.length}` },
    { icon: Dumbbell, label: "Séries", value: session.series },
    { icon: Repeat, label: "Repetições", value: session.totalRepetitions },
    { icon: Pause, label: "Pausas", value: session.pauses },
    { icon: SkipForward, label: "Descansos pulados", value: session.restSkips },
  ];

  return (
    <details open={isOpen} className="group rounded-sm border bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <IconCircle icon={Dumbbell} className="size-12 [&_svg]:size-5" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-bold wrap-break-word">
            {day(session.startedAt)} · {session.division}
          </span>
          <span className="text-sm text-muted-foreground">
            {session.sheet} · {time(session.startedAt)} às {time(session.endedAt)}
          </span>
        </span>
        {session.sources.map((source) => (
          <Badge key={source} variant="outline">
            {SOURCES[source]}
          </Badge>
        ))}
        <ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>

      <div className="flex flex-col gap-4 border-t p-4">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-3">
          {facts.map(({ icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 rounded-sm border bg-muted/30 p-3">
              <IconCircle icon={icon} className="size-10 [&_svg]:size-5" />
              <div className="min-w-0">
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="font-bold tabular-nums">{value}</dd>
              </div>
            </div>
          ))}
        </dl>

        {session.exercises.length > 0 && (
          <ul className="grid gap-2 lg:grid-cols-2">
            {session.exercises.map((exercise) => {
              const isDone = exercise.done >= exercise.total;

              return (
                <li key={exercise.id} className="flex flex-wrap items-center gap-3 rounded-sm border p-3 text-sm">
                  <IconCircle icon={isDone ? Check : Dumbbell} className="size-10 [&_svg]:size-5" />
                  <span className="flex min-w-0 flex-1 basis-40 flex-col">
                    <span className="font-medium wrap-break-word">{exercise.name}</span>
                    <span className="text-muted-foreground">
                      {exercise.done} de {plural(exercise.total, "série")} · {exercise.repetitions} repetições
                      {exercise.load !== null && ` · ${formatDecimal(exercise.load)} kg`}
                    </span>
                  </span>
                  <Badge variant={isDone ? "default" : "secondary"}>{isDone ? "Feito" : "Incompleto"}</Badge>
                </li>
              );
            })}
          </ul>
        )}

        <ol className="flex flex-col gap-2 text-sm">
          {session.logs.map((log) => {
            const Icon = LOG_ICONS[log.type];

            return (
              <li key={log.id} className="flex items-center gap-3">
                <span className="text-muted-foreground tabular-nums">{time(log.at)}</span>
                <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
                <span>{logDescription(log)}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </details>
  );
}

export function StudentActivityLog({ sessions }: { sessions: WorkoutSession[] }) {
  if (sessions.length === 0) return <EmptyState icon={Activity} title="Nenhuma atividade de treino registrada" />;

  const [last] = sessions;
  const days = new Set(sessions.map(({ startedAt }) => startedAt.slice(0, 10))).size;
  const series = sessions.reduce((sum, session) => sum + session.series, 0);
  const repetitions = sessions.reduce((sum, session) => sum + session.totalRepetitions, 0);
  const pauses = sessions.reduce((sum, session) => sum + session.pauses, 0);

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <SectionTitle icon={Activity} title="Resumo das atividades" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <SummaryCard icon={CalendarCheck} label="Último treino" value={day(last.startedAt)} hint={`${last.division} · ${time(last.startedAt)}`} />
          <SummaryCard icon={Flag} label="Treinos registrados" value={plural(sessions.length, "treino")} hint={`em ${plural(days, "dia")}`} />
          <SummaryCard icon={Clock} label="Séries feitas" value={plural(series, "série")} hint={`${plural(repetitions, "repetição", "repetições")} · ${plural(pauses, "pausa")}`} />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <SectionTitle icon={ListChecks} title="Registros de atividades" description="O que o aluno fez em cada treino, pelo app ou pelo totem." />
        {sessions.map((session, index) => (
          <Session key={session.key} session={session} isOpen={index === 0} />
        ))}
      </section>
    </div>
  );
}
