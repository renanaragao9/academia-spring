"use client";

import { Loader2, Plus, Save, Send, Trash2, WandSparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { toast } from "sonner";

import { BackLink } from "@/components/BackLink";
import { FormErrorAlert } from "@/components/FormErrorAlert";
import { DateField, TextField } from "@/components/FormFields";
import { SearchChoiceField } from "@/components/SearchChoiceField";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { StudentSelect } from "@/features/student/components/StudentSelect";
import { SelectedStudentHealth } from "@/features/student/components/SelectedStudentHealth";
import { trainingSheetService } from "@/features/training-sheet/services/trainingSheetService";
import type { DivisionFormValues, ExerciseFormValues, FullTrainingSheet, SheetDraft, TrainingSheetFormValues, TrainingSheetOptions } from "@/features/training-sheet/types/trainingSheetTypes";
import { missingSuggestions, SUGGESTED, type SuggestedField } from "@/features/training-sheet/utils/exerciseSuggestions";
import { draftToForm, emptyTrainingSheetForm, newDivision, newExercise, trainingSheetToForm } from "@/features/training-sheet/utils/trainingSheetDisplay";
import { hasErrors, toDivisionPayloads, toSheetPayload, validateTrainingSheet, type TrainingSheetFormErrors } from "@/features/training-sheet/validators/trainingSheetValidators";
import { ApiError } from "@/lib/api/errors";

interface TrainingSheetEditorProps {
  full: FullTrainingSheet | null;
  options: TrainingSheetOptions;
  defaultStudentId?: number;
  draft?: SheetDraft;
  backHref: string;
}

const NO_ERRORS: TrainingSheetFormErrors = { divisionRows: {}, exerciseRows: {} };

export function TrainingSheetEditor({ full, options, defaultStudentId, draft, backHref }: TrainingSheetEditorProps) {
  const router = useRouter();
  const isEdit = full !== null;
  const draftId = useRef<number | null>(draft?.id ?? null);
  const saving = useRef<Promise<unknown>>(Promise.resolve());
  const [values, setValues] = useState<TrainingSheetFormValues>(() => (full ? trainingSheetToForm(full) : draft ? draftToForm(draft) : { ...emptyTrainingSheetForm(), studentId: defaultStudentId ? String(defaultStudentId) : "" }));
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<TrainingSheetFormErrors>(NO_ERRORS);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function persistDraft(next: TrainingSheetFormValues): Promise<unknown> {
    saving.current = saving.current
      .catch(() => undefined)
      .then(async () => {
        draftId.current = (await trainingSheetService.saveDraft(next, draftId.current)).id;
      });

    return saving.current;
  }

  useEffect(() => {
    if (isEdit || !dirty) return;
    const timer = setTimeout(() => void persistDraft(values).catch(() => undefined), 1500);
    return () => clearTimeout(timer);
  }, [values, isEdit, dirty]);

  function update(change: (current: TrainingSheetFormValues) => TrainingSheetFormValues): void {
    setDirty(true);
    setValues(change);
  }

  function set<Key extends keyof TrainingSheetFormValues>(key: Key, value: TrainingSheetFormValues[Key]): void {
    update((current) => ({ ...current, [key]: value }));
  }

  function setDivision(key: string, change: (division: DivisionFormValues) => DivisionFormValues): void {
    update((current) => ({ ...current, divisions: current.divisions.map((division) => (division.key === key ? change(division) : division)) }));
  }

  function setExercise(divisionKey: string, exerciseKey: string, patch: Partial<ExerciseFormValues>): void {
    setDivision(divisionKey, (division) => ({ ...division, exercises: division.exercises.map((exercise) => (exercise.key === exerciseKey ? { ...exercise, ...patch } : exercise)) }));
  }

  function fillOnTab(event: KeyboardEvent<HTMLInputElement>, divisionKey: string, exercise: ExerciseFormValues, field: SuggestedField): void {
    if (event.key !== "Tab" || event.shiftKey || exercise[field].trim()) return;
    setExercise(divisionKey, exercise.key, { [field]: SUGGESTED[field] });
  }

  async function handleSaveDraft(): Promise<void> {
    setIsSaving(true);
    try {
      await persistDraft(values);
      setDirty(false);
      toast.success("Rascunho salvo.");
      router.push(backHref);
      router.refresh();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar o rascunho. Tente novamente.");
      setIsSaving(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateTrainingSheet(values);
    setErrors(found);
    if (hasErrors(found)) return;

    setIsSaving(true);
    try {
      if (full) await trainingSheetService.update(full.sheet.id, toSheetPayload(values), toDivisionPayloads(values));
      else await trainingSheetService.store(toSheetPayload(values), toDivisionPayloads(values));

      await saving.current.catch(() => undefined);
      if (draftId.current !== null) await trainingSheetService.removeDraft(draftId.current).catch(() => undefined);
      toast.success(isEdit ? "Ficha atualizada." : "Ficha criada.");
      router.push(backHref);
      router.refresh();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar a ficha. Tente novamente.");
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <BackLink href={backHref} label="Fichas" />
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">{isEdit ? "Editar ficha de treino" : "Nova ficha de treino"}</h1>
          <p className="text-muted-foreground">{isEdit ? "Ajuste os treinos do aluno por divisão." : "Monte a ficha aos poucos: o rascunho é salvo automaticamente no servidor."}</p>
        </div>
      </div>

      {formError && <FormErrorAlert message={formError} />}

      <section className="flex flex-col gap-4 rounded-sm border p-4">
        <h2 className="text-sm font-semibold">Dados da ficha</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <StudentSelect id="sheet-student" students={options.students} value={values.studentId} onChange={(value) => set("studentId", value)} error={errors.studentId} disabled={isSaving} />
          <TextField id="sheet-name" label="Nome" required placeholder="Ex.: Hipertrofia" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField id="sheet-start" label="Início" value={values.startDate} onChange={(value) => set("startDate", value)} disabled={isSaving} />
          <DateField id="sheet-end" label="Fim" value={values.endDate} onChange={(value) => set("endDate", value)} error={errors.endDate} disabled={isSaving} />
        </div>
        <div className="flex items-center gap-3">
          <Switch id="sheet-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="sheet-active">Ativa</FieldLabel>
        </div>
      </section>

      <SelectedStudentHealth studentId={values.studentId} />

      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-sm font-semibold">Treinos</h2>
            <p className="text-xs text-muted-foreground">Cada divisão (A, B, C...) tem seus exercícios.</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => set("divisions", [...values.divisions, newDivision()])} disabled={isSaving}>
            <Plus className="size-4" /> Divisão
          </Button>
        </div>
        {errors.divisions && <p className="text-sm text-destructive">{errors.divisions}</p>}

        {values.divisions.map((division, divisionIndex) => (
          <div key={division.key} className="flex flex-col gap-3 rounded-sm border p-4">
            <div className="flex items-end gap-3">
              <div className="min-w-0 flex-1">
                <SearchChoiceField id={`division-${divisionIndex}`} label={`Divisão ${divisionIndex + 1}`} searchPlaceholder="Buscar divisão..." options={options.trainingDivisions} value={division.trainingDivisionId} onChange={(value) => setDivision(division.key, (current) => ({ ...current, trainingDivisionId: value }))} error={errors.divisionRows[division.key]} disabled={isSaving} />
              </div>
              <Button type="button" variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label={`Remover divisão ${divisionIndex + 1}`} onClick={() => set("divisions", values.divisions.filter((current) => current.key !== division.key))} disabled={isSaving}>
                <Trash2 />
              </Button>
            </div>

            {division.exercises.map((exercise, exerciseIndex) => {
              const rowErrors = errors.exerciseRows[exercise.key] ?? {};

              return (
                <div key={exercise.key} className="grid gap-3 rounded-sm bg-muted/30 p-3 sm:grid-cols-[2fr_0.7fr_0.9fr_0.8fr_0.9fr_auto]">
                  <SearchChoiceField id={`exercise-${divisionIndex}-${exerciseIndex}`} label="Exercício" searchPlaceholder="Buscar exercício..." options={options.exercises} value={exercise.exerciseId} onChange={(value) => setExercise(division.key, exercise.key, { exerciseId: value })} error={rowErrors.exerciseId} disabled={isSaving} />
                  <TextField id={`series-${divisionIndex}-${exerciseIndex}`} label="Séries" required={false} placeholder={SUGGESTED.series} onKeyDown={(event) => fillOnTab(event, division.key, exercise, "series")} value={exercise.series} onChange={(value) => setExercise(division.key, exercise.key, { series: value })} error={rowErrors.series} disabled={isSaving} />
                  <TextField id={`reps-${divisionIndex}-${exerciseIndex}`} label="Repetições" placeholder={SUGGESTED.repetitions} onKeyDown={(event) => fillOnTab(event, division.key, exercise, "repetitions")} value={exercise.repetitions} onChange={(value) => setExercise(division.key, exercise.key, { repetitions: value })} disabled={isSaving} />
                  <TextField id={`load-${divisionIndex}-${exerciseIndex}`} label="Carga (kg)" placeholder={SUGGESTED.load} onKeyDown={(event) => fillOnTab(event, division.key, exercise, "load")} value={exercise.load} onChange={(value) => setExercise(division.key, exercise.key, { load: value })} error={rowErrors.load} disabled={isSaving} />
                  <TextField id={`rest-${divisionIndex}-${exerciseIndex}`} label="Descanso (s)" placeholder={SUGGESTED.restSeconds} onKeyDown={(event) => fillOnTab(event, division.key, exercise, "restSeconds")} value={exercise.restSeconds} onChange={(value) => setExercise(division.key, exercise.key, { restSeconds: value })} error={rowErrors.restSeconds} disabled={isSaving} />
                  <Button type="button" variant="ghost" size="icon" className="self-end text-destructive hover:text-destructive" aria-label={`Remover exercício ${exerciseIndex + 1} da divisão ${divisionIndex + 1}`} onClick={() => setDivision(division.key, (current) => ({ ...current, exercises: current.exercises.filter((item) => item.key !== exercise.key) }))} disabled={isSaving}>
                    <Trash2 />
                  </Button>
                  <div className="flex flex-wrap items-end gap-3 sm:col-span-6">
                    <div className="min-w-0 flex-1 basis-60">
                      <TextField id={`obs-${divisionIndex}-${exerciseIndex}`} label="Observação" placeholder="Opcional" value={exercise.observation} onChange={(value) => setExercise(division.key, exercise.key, { observation: value })} disabled={isSaving} />
                    </div>
                    <Button type="button" variant="outline" onClick={() => setExercise(division.key, exercise.key, missingSuggestions(exercise))} disabled={isSaving || Object.keys(missingSuggestions(exercise)).length === 0}>
                      <WandSparkles /> Preencher sugeridos
                    </Button>
                  </div>
                </div>
              );
            })}

            <button type="button" className="flex min-h-20 w-full cursor-pointer items-center justify-center gap-2 rounded-sm border-2 border-dashed p-3 text-sm font-medium text-muted-foreground transition-colors hover:border-brand hover:text-brand focus-visible:border-brand focus-visible:text-brand focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50" onClick={() => setDivision(division.key, (current) => ({ ...current, exercises: [...current.exercises, newExercise()] }))} disabled={isSaving}>
              <Plus className="size-5" aria-hidden="true" /> Adicionar exercício
            </button>
          </div>
        ))}

        <button type="button" className="flex min-h-28 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed p-4 text-sm font-medium text-muted-foreground transition-colors hover:border-brand hover:text-brand focus-visible:border-brand focus-visible:text-brand focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50" onClick={() => set("divisions", [...values.divisions, newDivision()])} disabled={isSaving}>
          <Plus className="size-7" aria-hidden="true" /> Adicionar divisão
        </button>
      </section>

      <div className="sticky bottom-0 -mx-1 flex flex-wrap justify-end gap-2 border-t bg-background/95 px-1 py-3 backdrop-blur">
        <Button type="button" variant="ghost" asChild disabled={isSaving}>
          <Link href={backHref}>Cancelar</Link>
        </Button>
        {!isEdit && (
          <Button type="button" variant="outline" onClick={() => void handleSaveDraft()} disabled={isSaving}>
            <Save className="size-4" /> Salvar rascunho
          </Button>
        )}
        <Button type="submit" disabled={isSaving}>
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} {isEdit ? "Salvar" : "Publicar ficha"}
        </Button>
      </div>
    </form>
  );
}
