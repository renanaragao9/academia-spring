"use client";

import { Check, ClipboardList, Dumbbell, Play, Trophy } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";

import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { useAppStudent } from "@/features/AppStudent/components/AppStudentProvider";
import { ExerciseView } from "@/features/AppStudent/components/ExerciseView";
import { useWorkoutProgress } from "@/features/AppStudent/utils/workoutProgress";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import type { TabletExercise } from "@/features/tablet/types/tabletTypes";
import { isExerciseDone, seriesCount } from "@/features/tablet/utils/tablet";
import { useWakeLock } from "@/features/tablet/utils/useWakeLock";
import { appStudentTracker } from "@/features/usage/services/studentTracker";
import { formatPeriod } from "@/lib/dates";
import { formatDecimal } from "@/lib/numbers";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

function ExerciseRow({ exercise, number, doneCount, isDone, onOpen }: { exercise: TabletExercise; number: number; doneCount: number; isDone: boolean; onOpen: () => void }) {
  const thumbnail = exercise.imagePath ?? exercise.gifPath;
  const total = seriesCount(exercise);

  return (
    <button type="button" data-track="Abrir exercício" onClick={onOpen} className={cn("flex w-full cursor-pointer items-center gap-3 rounded-xl border bg-card p-3 text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 active:bg-muted", isDone && "border-brand")}>
      <span className="relative shrink-0">
        {thumbnail ? <Image src={thumbnail} alt="" width={72} height={72} unoptimized className="size-18 rounded-lg border bg-white object-contain" /> : <IconCircle icon={Dumbbell} size="lg" className="m-1" />}
        <span className="absolute -top-1.5 -left-1.5 flex size-7 items-center justify-center rounded-full bg-brand text-sm font-extrabold text-brand-foreground">{isDone ? <Check className="size-4" strokeWidth={3} aria-label="Concluído" /> : number}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="leading-tight font-bold wrap-break-word">{exercise.name}</span>
        <span className="text-sm text-muted-foreground">
          {plural(total, "série")} de {exercise.repetitions}
          {exercise.load !== null && ` · ${formatDecimal(exercise.load)} kg`}
        </span>
        {doneCount > 0 && !isDone && (
          <span className="text-sm font-bold">
            {doneCount} de {total} feitas
          </span>
        )}
      </span>
    </button>
  );
}

export function WorkoutScreen() {
  const { student, company, today } = useAppStudent();
  const params = useSearchParams();
  const [done, setDone] = useWorkoutProgress(`${company.slug}:${student.profile.code}`, today);
  const sheet = student.sheets.find(({ divisions }) => divisions.some(({ id }) => String(id) === params.get("treino"))) ?? student.sheets.at(0);

  useWakeLock();
  useEffect(() => () => appStudentTracker.pause(), []);

  if (!sheet || sheet.divisions.length === 0) return <EmptyState icon={ClipboardList} title="Você ainda não tem ficha ativa" description="Fale com o professor para montar seu treino." className="py-20" />;

  const division = sheet.divisions.find(({ id }) => String(id) === params.get("treino")) ?? sheet.divisions[0];
  const { exercises } = division;
  const index = exercises.findIndex(({ id }) => String(id) === params.get("exercicio"));

  function go(divisionId: number, exerciseId: number | null, isNew = false): void {
    const url = `?treino=${divisionId}${exerciseId === null ? "" : `&exercicio=${exerciseId}`}`;
    if (isNew) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
    window.scrollTo(0, 0);
  }

  if (index >= 0) {
    const exercise = exercises[index];
    const next = exercises.at(index + 1);

    return (
      <ExerciseView
        key={exercise.id}
        exercise={exercise}
        position={`${index + 1} de ${exercises.length}`}
        doneCount={done[exercise.id] ?? 0}
        onDoneChange={(count) => {
          appStudentTracker.series({
            divisionId: division.id,
            exerciseId: exercise.id,
            previous: done[exercise.id] ?? 0,
            next: count,
            isFirst: !exercises.some(({ id }) => (done[id] ?? 0) > 0),
            isFinished: exercises.every((item) => (item.id === exercise.id ? count >= seriesCount(item) : isExerciseDone(item, done))),
          });
          setDone(exercise.id, count);
        }}
        onRestSkip={(seconds) => appStudentTracker.skipRest(division.id, exercise.id, seconds)}
        nextName={next?.name}
        onPrevious={index > 0 ? () => go(division.id, exercises[index - 1].id) : undefined}
        onNext={next ? () => go(division.id, next.id) : undefined}
        onClose={() => go(division.id, null)}
      />
    );
  }

  const pending = exercises.find((exercise) => !isExerciseDone(exercise, done));
  const hasStarted = exercises.some(({ id }) => (done[id] ?? 0) > 0);
  const finished = exercises.filter((exercise) => isExerciseDone(exercise, done)).length;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-3xl leading-tight font-extrabold tracking-tight wrap-break-word">{sheet.name}</h1>
        {(sheet.startDate || sheet.endDate) && <p className="text-muted-foreground">{formatPeriod(sheet.startDate, sheet.endDate)}</p>}
      </div>

      {student.sheets.length > 1 && (
        <div role="group" aria-label="Suas fichas" className="flex flex-wrap gap-2">
          {student.sheets
            .filter(({ divisions }) => divisions.length > 0)
            .map((item) => (
              <button key={item.id} type="button" data-track="Escolher ficha" aria-pressed={item.id === sheet.id} onClick={() => go(item.divisions[0].id, null)} className={cn("min-h-10 cursor-pointer rounded-full border px-4 text-sm font-semibold", item.id === sheet.id ? "border-brand" : "text-muted-foreground")}>
                {item.name}
              </button>
            ))}
        </div>
      )}

      <div role="group" aria-label="Divisões do treino" className="grid grid-cols-[repeat(auto-fit,minmax(6.5rem,1fr))] gap-2">
        {sheet.divisions.map((item) => (
          <button key={item.id} type="button" data-track="Escolher divisão" aria-pressed={item.id === division.id} onClick={() => go(item.id, null)} className={cn("flex min-h-16 cursor-pointer flex-col justify-center rounded-xl border px-3 py-2 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50", item.id === division.id ? "border-brand bg-brand text-brand-foreground" : "bg-card")}>
            <span className="leading-tight font-bold wrap-anywhere">{item.name}</span>
            <span className={cn("text-sm", item.id !== division.id && "text-muted-foreground")}>{plural(item.exercises.length, "exercício")}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col gap-2">
        <p className="font-semibold">
          {finished} de {plural(exercises.length, "exercício")} {finished === 1 ? "feito" : "feitos"}
        </p>
        <div role="progressbar" aria-label="Exercícios concluídos" aria-valuemin={0} aria-valuemax={exercises.length} aria-valuenow={finished} className="h-2.5 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${exercises.length ? (finished / exercises.length) * 100 : 0}%` }} />
        </div>
      </div>

      {pending ? (
        <Button
          type="button"
          className="h-14 rounded-xl text-lg font-extrabold"
          onClick={() => {
            if (!hasStarted) appStudentTracker.start(division.id);
            go(division.id, pending.id, true);
          }}
        >
          <Play className="size-5 fill-current" /> {hasStarted ? "Continuar treino" : "Começar treino"}
        </Button>
      ) : (
        exercises.length > 0 && (
          <p role="status" className="flex items-center gap-4 rounded-xl bg-brand p-4 text-lg font-extrabold text-brand-foreground">
            <IconCircle icon={Trophy} tone="inverted" /> Treino concluído. Mandou bem!
          </p>
        )
      )}

      {exercises.length === 0 ? (
        <EmptyState icon={Dumbbell} title="Este treino ainda não tem exercícios" />
      ) : (
        <ol className="flex flex-col gap-3">
          {exercises.map((exercise, position) => (
            <li key={exercise.id}>
              <ExerciseRow exercise={exercise} number={position + 1} doneCount={done[exercise.id] ?? 0} isDone={isExerciseDone(exercise, done)} onOpen={() => go(division.id, exercise.id, true)} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
