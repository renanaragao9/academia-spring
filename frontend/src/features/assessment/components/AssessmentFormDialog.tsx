"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { ChoiceSelect } from "@/components/ChoiceSelect";
import { DateField, TextAreaField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { Button } from "@/components/ui/button";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { StudentSelect } from "@/features/student/components/StudentSelect";
import { assessmentService } from "@/features/assessment/services/assessmentService";
import type { AssessmentFormValues, AssessmentOptions, FullAssessment, ItemFormValues, Option } from "@/features/assessment/types/assessmentTypes";
import { assessmentToForm, emptyAssessmentForm, newItem } from "@/features/assessment/utils/assessmentDisplay";
import { hasErrors, toAssessmentPayload, toItemPayloads, validateAssessment, type AssessmentFormErrors } from "@/features/assessment/validators/assessmentValidators";
import { ApiError } from "@/lib/api/errors";

interface AssessmentFormDialogProps {
  defaultStudentId?: number;
  full: FullAssessment | null;
  options: AssessmentOptions;
  onOpenChange: (open: boolean) => void;
}

const toChoices = (options: Option[]) => options.map((option) => ({ value: String(option.id), label: option.name }));
const NO_ERRORS: AssessmentFormErrors = { itemRows: {} };

export function AssessmentFormDialog({ full, options, defaultStudentId, onOpenChange }: AssessmentFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<AssessmentFormValues>(full ? assessmentToForm(full) : { ...emptyAssessmentForm(), studentId: defaultStudentId ? String(defaultStudentId) : "" });
  const [errors, setErrors] = useState<AssessmentFormErrors>(NO_ERRORS);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = full !== null;

  function set<Key extends keyof AssessmentFormValues>(key: Key, value: AssessmentFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function setItem(key: string, patch: Partial<ItemFormValues>): void {
    setValues((current) => ({ ...current, items: current.items.map((item) => (item.key === key ? { ...item, ...patch } : item)) }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateAssessment(values);
    setErrors(found);
    if (hasErrors(found)) return;

    setIsSaving(true);
    try {
      if (full) await assessmentService.update(full.assessment.id, toAssessmentPayload(values), toItemPayloads(values), full.items.map((item) => item.id));
      else await assessmentService.store(toAssessmentPayload(values), toItemPayloads(values));

      toast.success(isEdit ? "Avaliação atualizada." : "Avaliação criada.");
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar a avaliação. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar avaliação" : "Incluir avaliação"}
      description="Registre as medidas do aluno nesta avaliação."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <section className="flex flex-col gap-4 rounded-sm border p-4">
        <h3 className="text-sm font-semibold">Dados da avaliação</h3>
        <StudentSelect id="assessment-student" students={options.students} value={values.studentId} onChange={(value) => set("studentId", value)} error={errors.studentId} disabled={isSaving} />
        <TextField id="assessment-name" label="Nome" placeholder="Ex.: Avaliação inicial" value={values.name} onChange={(value) => set("name", value)} disabled={isSaving} />
        <div className="grid gap-4 sm:grid-cols-2">
          <DateField id="assessment-start" label="Início" value={values.startDate} onChange={(value) => set("startDate", value)} error={errors.startDate} disabled={isSaving} />
          <DateField id="assessment-end" label="Fim" value={values.endDate} onChange={(value) => set("endDate", value)} error={errors.endDate} disabled={isSaving} />
        </div>
        <TextAreaField id="assessment-observations" label="Observações" placeholder="Anotações sobre a avaliação" value={values.observations} onChange={(value) => set("observations", value)} disabled={isSaving} />
        <div className="flex items-center gap-3">
          <Switch id="assessment-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="assessment-active">Ativa</FieldLabel>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h3 className="text-sm font-semibold">Medidas</h3>
            <p className="text-xs text-muted-foreground">Peso, altura, circunferências e o que mais for medido.</p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => set("items", [...values.items, newItem()])} disabled={isSaving}>
            <Plus className="size-4" /> Medida
          </Button>
        </div>
        {errors.items && <p className="text-sm text-destructive">{errors.items}</p>}

        {values.items.map((item, index) => {
          const rowErrors = errors.itemRows[item.key] ?? {};

          return (
            <div key={item.key} className="grid gap-3 rounded-sm border p-3 sm:grid-cols-[1.5fr_1fr_0.7fr_auto]">
              <ChoiceSelect id={`item-type-${item.key}`} label="Medida" choices={toChoices(options.measurementTypes)} value={item.measurementTypeId} onChange={(value) => setItem(item.key, { measurementTypeId: value })} error={rowErrors.measurementTypeId} disabled={isSaving} />
              <TextField id={`item-value-${item.key}`} label="Valor" required placeholder="Ex.: 72,5" value={item.value} onChange={(value) => setItem(item.key, { value })} error={rowErrors.value} disabled={isSaving} />
              <TextField id={`item-unit-${item.key}`} label="Unidade" placeholder="kg, cm" value={item.unit} onChange={(value) => setItem(item.key, { unit: value })} disabled={isSaving} />
              <Button type="button" variant="ghost" size="icon" className="self-end text-destructive hover:text-destructive" aria-label={`Remover medida ${index + 1}`} onClick={() => set("items", values.items.filter((current) => current.key !== item.key))} disabled={isSaving}>
                <Trash2 />
              </Button>
              <div className="sm:col-span-4">
                <TextField id={`item-notes-${item.key}`} label="Observação" placeholder="Opcional" value={item.notes} onChange={(value) => setItem(item.key, { notes: value })} disabled={isSaving} />
              </div>
            </div>
          );
        })}
      </section>
    </RecordFormDialog>
  );
}
