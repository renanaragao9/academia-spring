"use client";

import { Activity, Loader2, Plus, Save, Send, Trash2, Weight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { BackLink } from "@/components/BackLink";
import { FormErrorAlert } from "@/components/FormErrorAlert";
import { ChoiceSelect } from "@/components/ChoiceSelect";
import { DateField, TextAreaField, TextField } from "@/components/FormFields";
import { SearchChoiceField } from "@/components/SearchChoiceField";
import { FormBox, FormHeading } from "@/components/RecordFormPage";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { assessmentService } from "@/features/assessment/services/assessmentService";
import { NO_UNIT, type AssessmentDraft, type AssessmentFormValues, type AssessmentOptions, type FullAssessment, type ItemFormValues } from "@/features/assessment/types/assessmentTypes";
import { assessmentToForm, draftToForm, emptyAssessmentForm, newItem, unitChoices } from "@/features/assessment/utils/assessmentDisplay";
import { hasErrors, toAssessmentPayload, toItemPayloads, validateAssessment, type AssessmentFormErrors } from "@/features/assessment/validators/assessmentValidators";
import { SelectedStudentHealth } from "@/features/student/components/SelectedStudentHealth";
import { StudentSelect } from "@/features/student/components/StudentSelect";
import { ApiError } from "@/lib/api/errors";
import { useSavingState } from "@/lib/useSavingState";

interface AssessmentEditorProps {
  full: FullAssessment | null;
  options: AssessmentOptions;
  defaultStudentId?: number;
  draft?: AssessmentDraft;
  backHref: string;
}

const NO_ERRORS: AssessmentFormErrors = { itemRows: {} };

export function AssessmentEditor({ full, options, defaultStudentId, draft, backHref }: AssessmentEditorProps) {
  const router = useRouter();
  const isEdit = full !== null;
  const draftId = useRef<number | null>(draft?.id ?? null);
  const saving = useRef<Promise<unknown>>(Promise.resolve());
  const [values, setValues] = useState<AssessmentFormValues>(() => (full ? assessmentToForm(full) : draft ? draftToForm(draft) : { ...emptyAssessmentForm(), studentId: defaultStudentId ? String(defaultStudentId) : "" }));
  const [dirty, setDirty] = useState(false);
  const [errors, setErrors] = useState<AssessmentFormErrors>(NO_ERRORS);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();

  function persistDraft(next: AssessmentFormValues): Promise<unknown> {
    saving.current = saving.current
      .catch(() => undefined)
      .then(async () => {
        draftId.current = (await assessmentService.saveDraft(next, draftId.current)).id;
      });

    return saving.current;
  }

  useEffect(() => {
    if (isEdit || !dirty || isSaving) return;
    const timer = setTimeout(() => void persistDraft(values).catch(() => undefined), 1500);
    return () => clearTimeout(timer);
  }, [values, isEdit, dirty, isSaving]);

  function update(change: (current: AssessmentFormValues) => AssessmentFormValues): void {
    setDirty(true);
    setValues(change);
  }

  function set<Key extends keyof AssessmentFormValues>(key: Key, value: AssessmentFormValues[Key]): void {
    update((current) => ({ ...current, [key]: value }));
  }

  function setItem(key: string, patch: Partial<ItemFormValues>): void {
    update((current) => ({ ...current, items: current.items.map((item) => (item.key === key ? { ...item, ...patch } : item)) }));
  }

  async function handleSaveDraft(): Promise<void> {
    setFormError(null);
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

    const found = validateAssessment(values);
    setErrors(found);
    if (hasErrors(found)) {
      setFormError("Confira os campos marcados antes de salvar.");
      return;
    }

    setIsSaving(true);
    try {
      if (full) await assessmentService.update(full.assessment.id, toAssessmentPayload(values), toItemPayloads(values), full.items.map((item) => item.id));
      else await assessmentService.store(toAssessmentPayload(values), toItemPayloads(values));

      await saving.current.catch(() => undefined);
      if (draftId.current !== null) await assessmentService.removeDraft(draftId.current).catch(() => undefined);
      setDirty(false);
      toast.success(isEdit ? "Avaliação atualizada." : "Avaliação criada.");
      router.push(backHref);
      router.refresh();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar a avaliação. Tente novamente.");
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <BackLink href={backHref} label={backHref.startsWith("/app/alunos/") ? "Aluno" : "Avaliações"} />
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">{isEdit ? "Editar avaliação" : "Nova avaliação"}</h1>
          <p className="text-muted-foreground">{isEdit ? "Ajuste os dados e as medidas do aluno." : "Meça com calma: o rascunho é salvo automaticamente no servidor."}</p>
        </div>
      </div>

      <FormBox title="Dados da avaliação" icon={Activity} tour="assessment-data">
        <div className="grid gap-4 sm:grid-cols-2">
          <StudentSelect id="assessment-student" students={options.students} value={values.studentId} onChange={(value) => set("studentId", value)} error={errors.studentId} disabled={isSaving} />
          <TextField id="assessment-name" label="Nome" placeholder="Ex.: Avaliação inicial" value={values.name} onChange={(value) => set("name", value)} disabled={isSaving} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField id="assessment-start" label="Início" value={values.startDate} onChange={(value) => set("startDate", value)} error={errors.startDate} disabled={isSaving} />
          <DateField id="assessment-end" label="Fim" value={values.endDate} onChange={(value) => set("endDate", value)} error={errors.endDate} disabled={isSaving} />
        </div>
        <TextAreaField id="assessment-observations" label="Observações" placeholder="Anotações sobre a avaliação" value={values.observations} onChange={(value) => set("observations", value)} disabled={isSaving} />
        <div className="flex items-center gap-3">
          <Switch id="assessment-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="assessment-active">Ativa</FieldLabel>
        </div>
      </FormBox>

      <SelectedStudentHealth studentId={values.studentId} />

      <section className="flex flex-col gap-4" data-tour="assessment-measures">
        <FormHeading title="Medidas" description="Peso, altura, circunferências e o que mais for medido." icon={Weight} />
        {errors.items && <p className="text-sm text-destructive">{errors.items}</p>}

        {values.items.map((item, index) => {
          const rowErrors = errors.itemRows[item.key] ?? {};

          return (
            <div key={item.key} className="grid grid-cols-2 gap-3 rounded-sm border p-4 sm:grid-cols-[1.5fr_1fr_1fr_auto]">
              <div className="col-span-full min-w-0 sm:col-span-1">
                <SearchChoiceField id={`item-type-${index}`} label="Medida" searchPlaceholder="Buscar medida..." options={options.measurementTypes} value={item.measurementTypeId} onChange={(value) => setItem(item.key, { measurementTypeId: value })} error={rowErrors.measurementTypeId} disabled={isSaving} />
              </div>
              <TextField id={`item-value-${index}`} label="Valor" required placeholder="Ex.: 72,5" value={item.value} onChange={(value) => setItem(item.key, { value })} error={rowErrors.value} disabled={isSaving} />
              <ChoiceSelect id={`item-unit-${index}`} label="Unidade" required={false} placeholder="Sem unidade" choices={unitChoices(item.unit)} value={item.unit.trim()} onChange={(value) => setItem(item.key, { unit: value === NO_UNIT ? "" : value })} disabled={isSaving} />
              <Button type="button" variant="ghost" size="icon" className="col-start-2 self-end justify-self-end text-destructive hover:text-destructive sm:col-start-4 sm:row-start-1" aria-label={`Remover medida ${index + 1}`} onClick={() => update((current) => ({ ...current, items: current.items.filter((other) => other.key !== item.key) }))} disabled={isSaving}>
                <Trash2 />
              </Button>
              <div className="col-span-full">
                <TextField id={`item-notes-${index}`} label="Observação" placeholder="Opcional" value={item.notes} onChange={(value) => setItem(item.key, { notes: value })} disabled={isSaving} />
              </div>
            </div>
          );
        })}

        <button type="button" className="flex min-h-28 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border-2 border-dashed p-4 text-sm font-medium text-muted-foreground transition-colors hover:border-brand hover:text-brand focus-visible:border-brand focus-visible:text-brand focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50" onClick={() => update((current) => ({ ...current, items: [...current.items, newItem()] }))} disabled={isSaving}>
          <Plus className="size-7" aria-hidden="true" /> Adicionar medida
        </button>
      </section>

      {formError && <FormErrorAlert message={formError} />}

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
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />} {isEdit ? "Salvar" : "Concluir avaliação"}
        </Button>
      </div>
    </form>
  );
}
