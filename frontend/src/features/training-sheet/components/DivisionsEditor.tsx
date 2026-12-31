"use client";

import { Plus, Trash2, WandSparkles } from "lucide-react";
import type { KeyboardEvent } from "react";

import { TextField } from "@/components/FormFields";
import { SearchChoiceField } from "@/components/SearchChoiceField";
import { Button } from "@/components/ui/button";
import type { DivisionFormValues, ExerciseFormValues, TrainingSheetOptions } from "@/features/training-sheet/types/trainingSheetTypes";
import { missingSuggestions, SUGGESTED, type SuggestedField } from "@/features/training-sheet/utils/exerciseSuggestions";
import { newDivision, newExercise } from "@/features/training-sheet/utils/trainingSheetDisplay";
import type { TrainingSheetFormErrors } from "@/features/training-sheet/validators/trainingSheetValidators";

interface DivisionsEditorProps {
  divisions: DivisionFormValues[];
  options: TrainingSheetOptions;
  errors: TrainingSheetFormErrors;
  disabled: boolean;
  onChange: (change: (current: DivisionFormValues[]) => DivisionFormValues[]) => void;
}

export function DivisionsEditor({ divisions, options, errors, disabled, onChange }: DivisionsEditorProps) {
  function setDivision(key: string, change: (division: DivisionFormValues) => DivisionFormValues): void {
    onChange((current) => current.map((division) => (division.key === key ? change(division) : division)));
  }

  function setExercise(divisionKey: string, exerciseKey: string, patch: Partial<ExerciseFormValues>): void {
    setDivision(divisionKey, (division) => ({ ...division, exercises: division.exercises.map((exercise) => (exercise.key === exerciseKey ? { ...exercise, ...patch } : exercise)) }));
  }

  function fillOnTab(event: KeyboardEvent<HTMLInputElement>, divisionKey: string, exercise: ExerciseFormValues, field: SuggestedField): void {
    if (event.key !== "Tab" || event.shiftKey || exercise[field].trim()) return;
    setExercise(divisionKey, exercise.key, { [field]: SUGGESTED[field] });
  }

  return (
    <>
      {errors.divisions && <p className="text-sm text-destructive">{errors.divisions}</p>}

      {divisions.map((division, divisionIndex) => (
        <div key={division.key} className="flex flex-col gap-3 rounded-sm border p-4">
          <div className="flex items-end gap-3">
            <div className="min-w-0 flex-1">
              <SearchChoiceField id={`division-${divisionIndex}`} label={`Divisão ${divisionIndex + 1}`} searchPlaceholder="Buscar divisão..." options={options.trainingDivisions} value={division.trainingDivisionId} onChange={(value) => setDivision(division.key, (current) => ({ ...current, trainingDivisionId: value }))} error={errors.divisionRows[division.key]} disabled={disabled} />
            </div>
            <Button type="button" variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label={`Remover divisão ${divisionIndex + 1}`} onClick={() => onChange((current) => current.filter((item) => item.key !== division.key))} disabled={disabled}>
              <Trash2 />
            </Button>
          </div>

          {division.exercises.map((exercise, exerciseIndex) => {
            const rowErrors = errors.exerciseRows[exercise.key] ?? {};

            return (
              <div key={exercise.key} className="grid grid-cols-2 gap-3 rounded-sm bg-muted/30 p-3 sm:grid-cols-[repeat(4,minmax(0,1fr))_auto] xl:grid-cols-[2fr_0.7fr_0.9fr_0.8fr_0.9fr_auto]">
                <div className="col-span-full min-w-0 sm:col-span-4 xl:col-span-1">
                  <SearchChoiceField id={`exercise-${divisionIndex}-${exerciseIndex}`} label="Exercício" searchPlaceholder="Buscar exercício..." options={options.exercises} value={exercise.exerciseId} onChange={(value) => setExercise(division.key, exercise.key, { exerciseId: value })} error={rowErrors.exerciseId} disabled={disabled} />
                </div>
                <TextField id={`series-${divisionIndex}-${exerciseIndex}`} label="Séries" required={false} placeholder={SUGGESTED.series} onKeyDown={(event) => fillOnTab(event, division.key, exercise, "series")} value={exercise.series} onChange={(value) => setExercise(division.key, exercise.key, { series: value })} error={rowErrors.series} disabled={disabled} />
                <TextField id={`reps-${divisionIndex}-${exerciseIndex}`} label="Repetições" placeholder={SUGGESTED.repetitions} onKeyDown={(event) => fillOnTab(event, division.key, exercise, "repetitions")} value={exercise.repetitions} onChange={(value) => setExercise(division.key, exercise.key, { repetitions: value })} disabled={disabled} />
                <TextField id={`load-${divisionIndex}-${exerciseIndex}`} label="Carga (kg)" placeholder={SUGGESTED.load} onKeyDown={(event) => fillOnTab(event, division.key, exercise, "load")} value={exercise.load} onChange={(value) => setExercise(division.key, exercise.key, { load: value })} error={rowErrors.load} disabled={disabled} />
                <TextField id={`rest-${divisionIndex}-${exerciseIndex}`} label="Descanso (s)" placeholder={SUGGESTED.restSeconds} onKeyDown={(event) => fillOnTab(event, division.key, exercise, "restSeconds")} value={exercise.restSeconds} onChange={(value) => setExercise(division.key, exercise.key, { restSeconds: value })} error={rowErrors.restSeconds} disabled={disabled} />
                <Button type="button" variant="ghost" size="icon" className="col-start-2 self-end justify-self-end text-destructive hover:text-destructive sm:col-start-5 sm:row-start-1 xl:col-start-auto xl:row-start-auto" aria-label={`Remover exercício ${exerciseIndex + 1} da divisão ${divisionIndex + 1}`} onClick={() => setDivision(division.key, (current) => ({ ...current, exercises: current.exercises.filter((item) => item.key !== exercise.key) }))} disabled={disabled}>
                  <Trash2 />
                </Button>
                <div className="col-span-full flex flex-wrap items-end gap-3">
                  <div className="min-w-0 flex-1 basis-60">
                    <TextField id={`obs-${divisionIndex}-${exerciseIndex}`} label="Observação" placeholder="Opcional" value={exercise.observation} onChange={(value) => setExercise(division.key, exercise.key, { observation: value })} disabled={disabled} />
                  </div>
                  <Button type="button" variant="outline" onClick={() => setExercise(division.key, exercise.key, missingSuggestions(exercise))} disabled={disabled || Object.keys(missingSuggestions(exercise)).length === 0}>
                    <WandSparkles /> Preencher sugeridos
                  </Button>
                </div>
              </div>
            );
          })}

          <button type="button" className="flex min-h-20 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border-2 border-dashed p-3 text-sm font-medium text-muted-foreground transition-colors hover:border-brand hover:text-brand focus-visible:border-brand focus-visible:text-brand focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50" onClick={() => setDivision(division.key, (current) => ({ ...current, exercises: [...current.exercises, newExercise()] }))} disabled={disabled}>
            <Plus className="size-5" aria-hidden="true" /> Adicionar exercício
          </button>
        </div>
      ))}

      <button type="button" className="flex min-h-28 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed p-4 text-sm font-medium text-muted-foreground transition-colors hover:border-brand hover:text-brand focus-visible:border-brand focus-visible:text-brand focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50" onClick={() => onChange((current) => [...current, newDivision()])} disabled={disabled}>
        <Plus className="size-7" aria-hidden="true" /> Adicionar divisão
      </button>
    </>
  );
}
