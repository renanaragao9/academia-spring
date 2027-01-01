"use client";

import { ArrowLeft, ArrowRight, Check, Dumbbell, MessageSquareText, PartyPopper, Repeat, Timer, Weight, type LucideIcon } from "lucide-react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import { useRestTimer } from "@/features/AppStudent/utils/useRestTimer";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import type { TabletExercise } from "@/features/tablet/types/tabletTypes";
import { formatRest, seriesCount } from "@/features/tablet/utils/tablet";
import { formatDecimal } from "@/lib/numbers";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

interface ExerciseViewProps {
  exercise: TabletExercise;
  position: string;
  doneCount: number;
  onDoneChange: (count: number) => void;
  nextName?: string;
  onPrevious?: () => void;
  onNext?: () => void;
  onClose: () => void;
  onRestSkip: (seconds: number) => void;
}

function Fact({ icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border bg-card p-3 text-center">
      <IconCircle icon={icon} />
      <div className="flex flex-col-reverse">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="text-xl leading-tight font-extrabold wrap-anywhere">{value}</dd>
      </div>
    </div>
  );
}

export function ExerciseView({ exercise, position, doneCount, onDoneChange, nextName, onPrevious, onNext, onClose, onRestSkip }: ExerciseViewProps) {
  const rest = useRestTimer();
  const media = exercise.gifPath ?? exercise.imagePath;
  const total = seriesCount(exercise);
  const isFinished = doneCount >= total;

  function toggleSeries(number: number): void {
    const count = doneCount === number ? number - 1 : number;
    onDoneChange(count);
    rest.start(count > doneCount && count < total ? (exercise.restSeconds ?? 0) : 0);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <Button type="button" variant="outline" className="h-11" onClick={onClose}>
          <ArrowLeft /> Lista
        </Button>
        <span className="text-sm font-semibold text-muted-foreground">Exercício {position}</span>
      </div>

      <div className="flex flex-col gap-1">
        <div className="relative flex aspect-4/3 items-center justify-center overflow-hidden rounded-xl border bg-white">{media ? <Image src={media} alt={`Execução de ${exercise.name}`} fill unoptimized className="object-contain" /> : <Dumbbell className="size-20 text-neutral-400" aria-hidden="true" />}</div>
        {media?.startsWith("/exercises/") && <p className="text-xs text-muted-foreground">Imagem adaptada de Open Exercises Dataset, de Laurent Wu (CC BY 4.0), ou de outra fonte aberta.</p>}
      </div>

      <div>
        <h1 className="text-2xl leading-tight font-extrabold tracking-tight wrap-break-word">{exercise.name}</h1>
        <p className="text-muted-foreground">
          {exercise.muscleGroup} · {exercise.equipmentType}
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-2">
        <Fact icon={Repeat} label="Repetições" value={exercise.repetitions} />
        <Fact icon={Weight} label="Carga" value={exercise.load === null ? "Livre" : `${formatDecimal(exercise.load)} kg`} />
        <Fact icon={Timer} label="Descanso" value={exercise.restSeconds ? formatRest(exercise.restSeconds) : "Livre"} />
      </dl>

      <div className="flex flex-wrap items-center gap-2">
        {Array.from({ length: total }, (_, index) => index + 1).map((number) => {
          const isDone = number <= doneCount;

          return (
            <button key={number} type="button" data-track="Marcar série" aria-pressed={isDone} aria-label={`Série ${number}`} onClick={() => toggleSeries(number)} className={cn("flex size-12 cursor-pointer items-center justify-center rounded-full border-2 text-lg font-extrabold outline-none focus-visible:ring-3 focus-visible:ring-ring/50", isDone && "border-brand bg-brand text-brand-foreground")}>
              {isDone ? <Check className="size-6" strokeWidth={3} aria-hidden="true" /> : number}
            </button>
          );
        })}
        <span className="ml-auto text-sm font-semibold">
          {Math.min(doneCount, total)} de {plural(total, "série")}
        </span>
      </div>

      {isFinished ? (
        <button type="button" onClick={onNext ?? onClose} className="flex min-h-16 cursor-pointer items-center gap-3 rounded-xl bg-brand px-4 py-2 text-left text-brand-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
          <IconCircle icon={PartyPopper} tone="inverted" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-lg leading-tight font-extrabold">Exercício feito!</span>
            <span className="text-sm font-medium wrap-break-word">{nextName ? `Próximo: ${nextName}` : "Voltar para a lista"}</span>
          </span>
          <ArrowRight className="size-6 shrink-0" aria-hidden="true" />
        </button>
      ) : rest.left > 0 ? (
        <div role="timer" className="flex min-h-16 items-center gap-3 rounded-xl bg-brand px-4 py-2 text-brand-foreground">
          <IconCircle icon={Timer} tone="inverted" />
          <span className="font-bold">Descanse</span>
          <span className="ml-auto text-3xl font-extrabold tabular-nums">{formatRest(rest.left)}</span>
          <button type="button" onClick={() => {
              onRestSkip(rest.left);
              rest.stop();
            }} className="h-11 cursor-pointer rounded-full bg-brand-foreground px-4 text-sm font-bold text-brand">
            Pular
          </button>
        </div>
      ) : (
        <Button type="button" className="h-16 rounded-xl text-lg font-extrabold" onClick={() => toggleSeries(doneCount + 1)}>
          <Check className="size-6" strokeWidth={3} /> Terminei a série {doneCount + 1}
        </Button>
      )}

      {exercise.observation && (
        <div className="flex items-start gap-3 rounded-xl border border-brand p-4">
          <IconCircle icon={MessageSquareText} />
          <div className="min-w-0">
            <h2 className="font-bold">Recado do professor</h2>
            <p className="whitespace-pre-line wrap-break-word">{exercise.observation}</p>
          </div>
        </div>
      )}
      {exercise.description && <p className="whitespace-pre-line text-muted-foreground wrap-break-word">{exercise.description}</p>}

      <div className="grid grid-cols-2 gap-3">
        <Button type="button" variant="outline" className="h-12" disabled={!onPrevious} onClick={onPrevious}>
          <ArrowLeft /> Anterior
        </Button>
        <Button type="button" variant="outline" className="h-12" disabled={!onNext} onClick={onNext}>
          Próximo <ArrowRight />
        </Button>
      </div>
    </div>
  );
}
