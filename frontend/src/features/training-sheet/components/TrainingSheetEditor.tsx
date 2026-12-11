"use client";

import { ArrowLeft, Loader2, Plus, Save, Send, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ChoiceSelect } from "@/components/ChoiceSelect";
import { FormErrorAlert } from "@/components/FormErrorAlert";
import { DateField, TextField } from "@/components/FormFields";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { trainingSheetService } from "@/features/training-sheet/services/trainingSheetService";
import type { DivisionFormValues, ExerciseFormValues, FullTrainingSheet, Option, SheetDraft, TrainingSheetFormValues, TrainingSheetOptions } from "@/features/training-sheet/types/trainingSheetTypes";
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

const toChoices = (options: Option[]) => options.map((option) => ({ value: String(option.id), label: option.name }));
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

  // saves run one after another so the first POST finishes (and yields the id) before later PUTs
  function persistDraft(next: TrainingSheetFormValues): Promise<unknown> {
    saving.current = saving.current
      .catch(() => undefined)
      .then(async () => {
        draftId.current = (await trainingSheetService.saveDraft(next, draftId.current)).id;
      });

    return saving.current;
  }

  // autosave drafts while the teacher edits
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
      if (full) await trainingSheetService.update(full.sheet.id, toSheetPayload(values), toDivisionPayloads(values), full);
      else await trainingSheetService.store(toSheetPayload(values), toDivisionPayloads(values));

      await saving.current.catch(() => undefined);
      if (draftId.current !== null) await trainingSheetService.removeDraft(draftId.current);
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
        <Link href={backHref} className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" aria-hidden="true" /> Fichas
        </Link>
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">{isEdit ? "Editar ficha de treino" : "Nova ficha de treino"}</h1>
          <p className="text-muted-foreground">{isEdit ? "Ajuste os treinos do aluno por divisão." : "Monte a ficha aos poucos: o rascunho é salvo automaticamente no servidor."}</p>
        </div>
      </div>

      {formError && <FormErrorAlert message={formError} />}

      <section className="flex flex-col gap-4 rounded-sm border p-4">
        <h2 className="text-sm font-semibold">Dados da ficha</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <ChoiceSelect id="sheet-student" label="Aluno" choices={toChoices(options.students)} value={values.studentId} onChange={(value) => set("studentId", value)} error={errors.studentId} disabled={isSaving} />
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
                <ChoiceSelect id={`division-${division.key}`} label={`Divisão ${divisionIndex + 1}`} choices={toChoices(options.trainingDivisions)} value={division.trainingDivisionId} onChange={(value) => setDivision(division.key, (current) => ({ ...current, trainingDivisionId: value }))} error={errors.divisionRows[division.key]} disabled={isSaving} />
              </div>
              <Button type="button" variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label={`Remover divisão ${divisionIndex + 1}`} onClick={() => set("divisions", values.divisions.filter((current) => current.key !== division.key))} disabled={isSaving}>
                <Trash2 />
              </Button>
            </div>

            {division.exercises.map((exercise, exerciseIndex) => {
              const rowErrors = errors.exerciseRows[exercise.key] ?? {};

              return (
                <div key={exercise.key} className="grid gap-3 rounded-sm bg-muted/30 p-3 sm:grid-cols-[2fr_0.7fr_0.9fr_0.8fr_0.9fr_auto]">
                  <ChoiceSelect id={`exercise-${exercise.key}`} label="Exercício" choices={toChoices(options.exercises)} value={exercise.exerciseId} onChange={(value) => setExercise(division.key, exercise.key, { exerciseId: value })} error={rowErrors.exerciseId} disabled={isSaving} />
                  <TextField id={`series-${exercise.key}`} label="Séries" required={false} placeholder="3" value={exercise.series} onChange={(value) => setExercise(division.key, exercise.key, { series: value })} error={rowErrors.series} disabled={isSaving} />
                  <TextField id={`reps-${exercise.key}`} label="Repetições" placeholder="10-12" value={exercise.repetitions} onChange={(value) => setExercise(division.key, exercise.key, { repetitions: value })} disabled={isSaving} />
                  <TextField id={`load-${exercise.key}`} label="Carga (kg)" placeholder="20" value={exercise.load} onChange={(value) => setExercise(division.key, exercise.key, { load: value })} error={rowErrors.load} disabled={isSaving} />
                  <TextField id={`rest-${exercise.key}`} label="Descanso (s)" placeholder="60" value={exercise.restSeconds} onChange={(value) => setExercise(division.key, exercise.key, { restSeconds: value })} error={rowErrors.restSeconds} disabled={isSaving} />
                  <Button type="button" variant="ghost" size="icon" className="self-end text-destructive hover:text-destructive" aria-label={`Remover exercício ${exerciseIndex + 1} da divisão ${divisionIndex + 1}`} onClick={() => setDivision(division.key, (current) => ({ ...current, exercises: current.exercises.filter((item) => item.key !== exercise.key) }))} disabled={isSaving}>
                    <Trash2 />
                  </Button>
                  <div className="sm:col-span-6">
                    <TextField id={`obs-${exercise.key}`} label="Observação" placeholder="Opcional" value={exercise.observation} onChange={(value) => setExercise(division.key, exercise.key, { observation: value })} disabled={isSaving} />
                  </div>
                </div>
              );
            })}

            <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => setDivision(division.key, (current) => ({ ...current, exercises: [...current.exercises, newExercise()] }))} disabled={isSaving}>
              <Plus className="size-4" /> Exercício
            </Button>
          </div>
        ))}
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
