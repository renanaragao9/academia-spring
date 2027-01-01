"use client";

import { ArrowLeft, ArrowRight, Check, Dumbbell, List, MessageSquareText, PartyPopper, Repeat, Timer, Weight, X, type LucideIcon } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import type { TabletExercise } from "@/features/tablet/types/tabletTypes";
import { formatRest, seriesCount } from "@/features/tablet/utils/tablet";
import { formatDecimal } from "@/lib/numbers";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

const MAX_REST_SECONDS = 600;

interface ExerciseScreenProps {
  exercise: TabletExercise;
  position: string;
  doneCount: number;
  onDoneChange: (count: number) => void;
  onRestingChange: (isResting: boolean) => void;
  onPrevious?: () => void;
  nextName?: string;
  onNext?: () => void;
  onClose: () => void;
  onRestSkip: (seconds: number) => void;
}

function Fact({ icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex flex-col gap-3 rounded-lg bg-card p-4 xl:flex-row xl:items-center">
      <IconCircle icon={icon} />
      <div className="flex min-w-0 flex-col-reverse">
        <dt className="font-medium text-foreground/75">{label}</dt>
        <dd className="text-2xl leading-tight font-extrabold wrap-anywhere">{value}</dd>
      </div>
    </div>
  );
}

export function ExerciseScreen({ exercise, position, doneCount, onDoneChange, onRestingChange, onPrevious, nextName, onNext, onClose, onRestSkip }: ExerciseScreenProps) {
  const [restLeft, setRestLeft] = useState(0);
  const media = exercise.gifPath ?? exercise.imagePath;
  const total = seriesCount(exercise);
  const isResting = restLeft > 0;
  const isFinished = doneCount >= total;

  useEffect(() => {
    onRestingChange(isResting);
    if (!isResting) return;
    const timer = setInterval(() => setRestLeft((left) => Math.max(0, left - 1)), 1000);

    return () => {
      clearInterval(timer);
      onRestingChange(false);
    };
  }, [isResting, onRestingChange]);

  function toggleSeries(number: number): void {
    const count = doneCount === number ? number - 1 : number;
    onDoneChange(count);
    setRestLeft(count > doneCount && count < total ? Math.min(MAX_REST_SECONDS, exercise.restSeconds ?? 0) : 0);
  }

  return (
    <div className="flex min-h-full flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" className="h-14 text-lg" onClick={onClose}>
          <List /> Lista
        </Button>
        <span className="text-lg font-bold text-foreground/75">Exercício {position}</span>
        <div className="ml-auto flex gap-3">
          <Button type="button" variant="outline" className="h-14 text-lg" disabled={!onPrevious} onClick={onPrevious}>
            <ArrowLeft /> Anterior
          </Button>
          <Button type="button" className="h-14 text-lg" onClick={onNext ?? onClose}>
            {onNext ? "Próximo" : "Terminar"} <ArrowRight />
          </Button>
        </div>
      </div>

      <div className="grid flex-1 gap-6 portrait:content-start landscape:grid-cols-2">
        <div className="flex flex-col gap-2">
          <div className="relative flex items-center justify-center overflow-hidden rounded-xl bg-white portrait:aspect-4/3 portrait:max-h-[45dvh] landscape:min-h-64 landscape:flex-1">{media ? <Image src={media} alt={`Execução de ${exercise.name}`} fill unoptimized className="object-contain" /> : <Dumbbell className="size-24 text-neutral-400" aria-hidden="true" />}</div>
          {media?.startsWith("/exercises/") && <p className="text-xs text-muted-foreground">Imagem adaptada de Open Exercises Dataset, de Laurent Wu (CC BY 4.0), ou de outra fonte aberta.</p>}
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <div>
            <h1 className="text-3xl leading-tight font-extrabold tracking-tight wrap-break-word">{exercise.name}</h1>
            <p className="text-lg font-medium text-foreground/75">
              {exercise.muscleGroup} · {exercise.equipmentType}
            </p>
          </div>

          <dl className="grid grid-cols-3 gap-3">
            <Fact icon={Repeat} label="Repetições" value={exercise.repetitions} />
            <Fact icon={Weight} label="Carga" value={exercise.load === null ? "Livre" : `${formatDecimal(exercise.load)} kg`} />
            <Fact icon={Timer} label="Descanso" value={exercise.restSeconds ? formatRest(exercise.restSeconds) : "Livre"} />
          </dl>

          <div className="flex flex-col gap-3">
            <h2 className="text-xl font-extrabold">
              {Math.min(doneCount, total)} de {plural(total, "série")} {doneCount === 1 ? "feita" : "feitas"}
            </h2>
            <div className="flex flex-wrap gap-3">
              {Array.from({ length: total }, (_, index) => index + 1).map((number) => {
                const isDone = number <= doneCount;

                return (
                  <button key={number} type="button" data-track="Marcar série" aria-pressed={isDone} aria-label={`Série ${number}`} onClick={() => toggleSeries(number)} className={cn("flex size-14 cursor-pointer items-center justify-center rounded-full border-2 text-2xl font-extrabold outline-none transition-transform focus-visible:ring-4 focus-visible:ring-ring active:scale-95", isDone ? "border-brand bg-brand text-brand-foreground" : "border-border")}>
                    {isDone ? <Check className="size-8" strokeWidth={3} aria-hidden="true" /> : number}
                  </button>
                );
              })}
            </div>
          </div>

          {!isResting && !isFinished && (
            <Button type="button" className="h-22 rounded-xl text-2xl font-extrabold" onClick={() => toggleSeries(doneCount + 1)}>
              <Check className="size-8" strokeWidth={3} /> Terminei a série {doneCount + 1}
            </Button>
          )}

          {isFinished && (
            <button type="button" onClick={onNext ?? onClose} className="flex min-h-22 cursor-pointer items-center gap-4 rounded-xl bg-brand px-5 py-3 text-left text-brand-foreground outline-none transition-transform focus-visible:ring-4 focus-visible:ring-ring active:scale-[0.98]">
              <IconCircle icon={PartyPopper} tone="inverted" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-2xl leading-tight font-extrabold">Exercício feito!</span>
                <span className="text-lg font-medium wrap-break-word">{nextName ? `Próximo: ${nextName}` : "Voltar para a lista"}</span>
              </span>
              <ArrowRight className="size-8 shrink-0" aria-hidden="true" />
            </button>
          )}

          {isResting && (
            <div role="timer" className="flex min-h-22 items-center gap-4 rounded-xl bg-brand px-5 py-3 text-brand-foreground">
              <IconCircle icon={Timer} tone="inverted" />
              <span className="text-xl font-bold">Descanse</span>
              <span className="ml-auto text-5xl font-extrabold tabular-nums">{formatRest(restLeft)}</span>
              <button type="button" aria-label="Pular descanso" onClick={() => {
                  onRestSkip(restLeft);
                  setRestLeft(0);
                }} className="flex h-14 cursor-pointer items-center gap-2 rounded-full bg-brand-foreground px-5 text-lg font-bold text-brand outline-none focus-visible:ring-4 focus-visible:ring-ring">
                <X className="size-6" aria-hidden="true" /> Pular
              </button>
            </div>
          )}

          {exercise.observation && (
            <div className="flex items-start gap-4 rounded-xl border-2 border-brand p-5">
              <IconCircle icon={MessageSquareText} />
              <div className="min-w-0">
                <h2 className="text-lg font-extrabold">Recado do professor</h2>
                <p className="text-lg whitespace-pre-line wrap-break-word">{exercise.observation}</p>
              </div>
            </div>
          )}
          {exercise.description && <p className="text-lg font-medium whitespace-pre-line text-foreground/75 wrap-break-word">{exercise.description}</p>}
        </div>
      </div>
    </div>
  );
}
