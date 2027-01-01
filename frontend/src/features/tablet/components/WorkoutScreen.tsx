"use client";

import { Check, ClipboardList, Dumbbell, Play, Trophy } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { ExerciseScreen } from "@/features/tablet/components/ExerciseScreen";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import type { DoneSeries, TabletExercise, TabletSheet } from "@/features/tablet/types/tabletTypes";
import { isExerciseDone, seriesCount } from "@/features/tablet/utils/tablet";
import { tabletTracker } from "@/features/usage/services/studentTracker";
import { formatPeriod } from "@/lib/dates";
import { formatDecimal } from "@/lib/numbers";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

interface WorkoutScreenProps {
  sheets: TabletSheet[];
  done: DoneSeries;
  onDoneChange: (exerciseId: number, count: number) => void;
  onRestingChange: (isResting: boolean) => void;
}

interface ExerciseCardProps {
  exercise: TabletExercise;
  number: number;
  doneCount: number;
  isDone: boolean;
  onOpen: () => void;
}

function ExerciseCard({ exercise, number, doneCount, isDone, onOpen }: ExerciseCardProps) {
  const thumbnail = exercise.imagePath ?? exercise.gifPath;
  const total = seriesCount(exercise);

  return (
    <button type="button" data-track="Abrir exercício" onClick={onOpen} className={cn("flex w-full cursor-pointer items-center gap-4 rounded-xl border-2 bg-card p-3 text-left outline-none transition-transform focus-visible:ring-4 focus-visible:ring-ring active:scale-[0.98]", isDone ? "border-brand" : "border-transparent")}>
      <span className="relative shrink-0">
        {thumbnail ? <Image src={thumbnail} alt="" width={88} height={88} unoptimized className="size-22 rounded-lg bg-white object-contain" /> : <IconCircle icon={Dumbbell} size="lg" className="m-3" />}
        <span className="absolute -top-1 -left-1 flex size-8 items-center justify-center rounded-full bg-brand text-base font-extrabold text-brand-foreground">{isDone ? <Check className="size-5" strokeWidth={3} aria-label="Concluído" /> : number}</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-xl leading-tight font-extrabold wrap-break-word">{exercise.name}</span>
        <span className="text-lg font-medium text-foreground/75">
          {plural(total, "série")} de {exercise.repetitions}
        </span>
        {(exercise.load !== null || (doneCount > 0 && !isDone)) && (
          <span className="text-lg font-bold">
            {[exercise.load !== null && `${formatDecimal(exercise.load)} kg`, doneCount > 0 && !isDone && `${doneCount} de ${total} feitas`].filter(Boolean).join(" · ")}
          </span>
        )}
      </span>
    </button>
  );
}

export function WorkoutScreen({ sheets, done, onDoneChange, onRestingChange }: WorkoutScreenProps) {
  const [sheetId, setSheetId] = useState(sheets.at(0)?.id);
  const [divisionId, setDivisionId] = useState<number | null>(null);
  const [exerciseId, setExerciseId] = useState<number | null>(null);
  const sheet = sheets.find(({ id }) => id === sheetId) ?? sheets.at(0);

  useEffect(() => () => tabletTracker.pause(), []);

  if (!sheet || sheet.divisions.length === 0) return <EmptyState icon={ClipboardList} title="Você ainda não tem ficha ativa" description="Fale com o professor para montar seu treino." className="py-20 [&_p]:text-xl" />;

  const division = sheet.divisions.find(({ id }) => id === divisionId) ?? sheet.divisions[0];
  const { exercises } = division;
  const index = exercises.findIndex(({ id }) => id === exerciseId);

  if (index >= 0) {
    return (
      <ExerciseScreen
        key={exercises[index].id}
        exercise={exercises[index]}
        position={`${index + 1} de ${exercises.length}`}
        doneCount={done[exercises[index].id] ?? 0}
        onDoneChange={(count) => {
          const exercise = exercises[index];
          tabletTracker.series({
            divisionId: division.id,
            exerciseId: exercise.id,
            previous: done[exercise.id] ?? 0,
            next: count,
            isFirst: !exercises.some(({ id }) => (done[id] ?? 0) > 0),
            isFinished: exercises.every((item) => (item.id === exercise.id ? count >= seriesCount(item) : isExerciseDone(item, done))),
          });
          onDoneChange(exercise.id, count);
        }}
        onRestSkip={(seconds) => tabletTracker.skipRest(division.id, exercises[index].id, seconds)}
        onRestingChange={onRestingChange}
        onPrevious={index > 0 ? () => setExerciseId(exercises[index - 1].id) : undefined}
        nextName={exercises[index + 1]?.name}
        onNext={index < exercises.length - 1 ? () => setExerciseId(exercises[index + 1].id) : undefined}
        onClose={() => setExerciseId(null)}
      />
    );
  }

  const pending = exercises.find((exercise) => !isExerciseDone(exercise, done));
  const hasStarted = exercises.some(({ id }) => (done[id] ?? 0) > 0);
  const finished = exercises.filter((exercise) => isExerciseDone(exercise, done)).length;

  return (
    <div className="grid items-start gap-6 landscape:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <div className="flex min-w-0 flex-col gap-5 landscape:sticky landscape:top-0">
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight wrap-break-word">{sheet.name}</h1>
          {(sheet.startDate || sheet.endDate) && <p className="text-lg font-medium text-foreground/75">{formatPeriod(sheet.startDate, sheet.endDate)}</p>}
        </div>

        {sheets.length > 1 && (
          <div role="group" aria-label="Suas fichas" className="flex flex-wrap gap-2">
            {sheets.map((item) => (
              <button key={item.id} type="button" data-track="Escolher ficha" aria-pressed={item.id === sheet.id} onClick={() => setSheetId(item.id)} className={cn("h-12 cursor-pointer rounded-full border-2 px-6 text-lg font-bold", item.id === sheet.id ? "border-brand" : "border-border text-muted-foreground")}>
                {item.name}
              </button>
            ))}
          </div>
        )}

        <div role="group" aria-label="Divisões do treino" className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-3">
          {sheet.divisions.map((item) => (
            <button key={item.id} type="button" data-track="Escolher divisão" aria-pressed={item.id === division.id} onClick={() => setDivisionId(item.id)} className={cn("flex min-h-20 cursor-pointer flex-col justify-center rounded-xl px-5 py-3 text-left outline-none transition-transform active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-ring", item.id === division.id ? "bg-brand text-brand-foreground" : "bg-card")}>
              <span className="text-xl leading-tight font-extrabold wrap-anywhere">{item.name}</span>
              <span className={cn("font-medium", item.id !== division.id && "text-foreground/75")}>{plural(item.exercises.length, "exercício")}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-lg font-bold">
            {finished} de {plural(exercises.length, "exercício")} {finished === 1 ? "feito" : "feitos"}
          </p>
          <div role="progressbar" aria-label="Exercícios concluídos" aria-valuemin={0} aria-valuemax={exercises.length} aria-valuenow={finished} className="h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-brand transition-all" style={{ width: `${exercises.length ? (finished / exercises.length) * 100 : 0}%` }} />
          </div>
        </div>

        {pending && (
          <Button
            type="button"
            className="h-18 text-2xl font-extrabold"
            onClick={() => {
              if (!hasStarted) tabletTracker.start(division.id);
              setExerciseId(pending.id);
            }}
          >
            <Play className="size-7 fill-current" /> {hasStarted ? "Continuar treino" : "Começar treino"}
          </Button>
        )}

        {exercises.length > 0 && !pending && (
          <p role="status" className="flex items-center gap-4 rounded-xl bg-brand p-5 text-2xl leading-tight font-extrabold text-brand-foreground">
            <IconCircle icon={Trophy} tone="inverted" size="lg" /> Treino concluído. Mandou bem!
          </p>
        )}
      </div>

      {exercises.length === 0 ? (
        <EmptyState icon={Dumbbell} title="Este treino ainda não tem exercícios" className="[&_p]:text-xl" />
      ) : (
        <ol className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-3">
          {exercises.map((exercise, position) => (
            <li key={exercise.id} className="*:h-full">
              <ExerciseCard exercise={exercise} number={position + 1} doneCount={done[exercise.id] ?? 0} isDone={isExerciseDone(exercise, done)} onOpen={() => setExerciseId(exercise.id)} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
