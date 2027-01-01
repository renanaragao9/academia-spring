"use client";

import { ClipboardList, Dumbbell, Loader2, Save, Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { BackLink } from "@/components/BackLink";
import { FormErrorAlert } from "@/components/FormErrorAlert";
import { DateField, TextField } from "@/components/FormFields";
import { FormBox, FormHeading } from "@/components/RecordFormPage";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { StudentSelect } from "@/features/student/components/StudentSelect";
import { SelectedStudentHealth } from "@/features/student/components/SelectedStudentHealth";
import { DivisionsEditor } from "@/features/training-sheet/components/DivisionsEditor";
import { TemplateActions } from "@/features/training-sheet/components/TemplateActions";
import { trainingSheetService } from "@/features/training-sheet/services/trainingSheetService";
import type { FullTrainingSheet, SheetDraft, TrainingSheetFormValues, TrainingSheetOptions } from "@/features/training-sheet/types/trainingSheetTypes";
import { mergeDivisions } from "@/features/training-sheet/utils/sheetTemplate";
import { draftToForm, emptyTrainingSheetForm, trainingSheetToForm } from "@/features/training-sheet/utils/trainingSheetDisplay";
import { hasErrors, toDivisionPayloads, toSheetPayload, validateTrainingSheet, type TrainingSheetFormErrors } from "@/features/training-sheet/validators/trainingSheetValidators";
import { ApiError } from "@/lib/api/errors";
import { useSavingState } from "@/lib/useSavingState";

interface TrainingSheetEditorProps {
  full: FullTrainingSheet | null;
  options: TrainingSheetOptions;
  defaultStudentId?: number;
  draft?: SheetDraft;
  backHref: string;
  canSaveTemplate: boolean;
  canDeleteTemplate: boolean;
}

const NO_ERRORS: TrainingSheetFormErrors = { divisionRows: {}, exerciseRows: {} };

export function TrainingSheetEditor({ full, options, defaultStudentId, draft, backHref, canSaveTemplate, canDeleteTemplate }: TrainingSheetEditorProps) {
  const router = useRouter();
  const isEdit = full !== null;
  const draftId = useRef<number | null>(draft?.id ?? null);
  const saving = useRef<Promise<unknown>>(Promise.resolve());
  const [values, setValues] = useState<TrainingSheetFormValues>(() => (full ? trainingSheetToForm(full) : draft ? draftToForm(draft) : { ...emptyTrainingSheetForm(), studentId: defaultStudentId ? String(defaultStudentId) : "" }));
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<TrainingSheetFormErrors>(NO_ERRORS);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();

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
      setDirty(false);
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

      <FormBox title="Dados da ficha" icon={ClipboardList} tour="sheet-data">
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
      </FormBox>

      <SelectedStudentHealth studentId={values.studentId} />

      <section className="flex flex-col gap-4" data-tour="sheet-workouts">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <FormHeading title="Treinos" description="Cada divisão (A, B, C...) tem seus exercícios." icon={Dumbbell} />
          <TemplateActions
            divisions={values.divisions}
            options={options}
            canSave={canSaveTemplate}
            canDelete={canDeleteTemplate}
            disabled={isSaving}
            onImport={(name, imported) => update((current) => ({ ...current, name: current.name || name, divisions: mergeDivisions(current.divisions, imported) }))}
          />
        </div>
        <DivisionsEditor divisions={values.divisions} options={options} errors={errors} disabled={isSaving} onChange={(change) => update((current) => ({ ...current, divisions: change(current.divisions) }))} />
      </section>

      <div className="sticky bottom-0 -mx-1 flex flex-wrap justify-end gap-2 border-t bg-background/95 px-1 py-3 backdrop-blur" data-tour="form-save">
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
