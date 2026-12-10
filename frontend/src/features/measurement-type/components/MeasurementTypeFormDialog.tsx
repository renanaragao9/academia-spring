"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { measurementTypeService } from "@/features/measurement-type/services/measurementTypeService";
import { EMPTY_MEASUREMENT_TYPE_FORM, type MeasurementType, type MeasurementTypeFormValues } from "@/features/measurement-type/types/measurementTypeTypes";
import { measurementTypeToForm } from "@/features/measurement-type/utils/measurementTypeDisplay";
import { toMeasurementTypePayload, validateMeasurementType, type MeasurementTypeFormErrors } from "@/features/measurement-type/validators/measurementTypeValidators";
import { ApiError } from "@/lib/api/errors";

interface MeasurementTypeFormDialogProps {
  measurementType: MeasurementType | null;
  onOpenChange: (open: boolean) => void;
}

export function MeasurementTypeFormDialog({ measurementType, onOpenChange }: MeasurementTypeFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<MeasurementTypeFormValues>(measurementType ? measurementTypeToForm(measurementType) : EMPTY_MEASUREMENT_TYPE_FORM);
  const [errors, setErrors] = useState<MeasurementTypeFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = measurementType !== null;

  function set<Key extends keyof MeasurementTypeFormValues>(key: Key, value: MeasurementTypeFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateMeasurementType(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (measurementType) await measurementTypeService.update(measurementType.id, toMeasurementTypePayload(values));
      else await measurementTypeService.store(toMeasurementTypePayload(values));

      toast.success(isEdit ? "Tipo atualizado." : "Tipo criado.");
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o tipo. Tente novamente.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar tipo" : "Incluir tipo"}
      description="Medidas registradas nas avaliações."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <TextField id="measurement-type-name" label="Nome" required placeholder="Ex.: Peso" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
      <TextAreaField id="measurement-type-description" label="Descrição" placeholder="Ex.: Circunferência em centímetros" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
      <div className="flex items-center gap-3">
        <Switch id="measurement-type-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
        <FieldLabel htmlFor="measurement-type-active">Ativo</FieldLabel>
      </div>
    </RecordFormDialog>
  );
}
