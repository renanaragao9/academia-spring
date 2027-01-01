"use client";

import { ListChecks } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { TextAreaField, TextField } from "@/components/FormFields";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { trainingDivisionService } from "@/features/training-division/services/trainingDivisionService";
import { EMPTY_TRAINING_DIVISION_FORM, type TrainingDivision, type TrainingDivisionFormValues } from "@/features/training-division/types/trainingDivisionTypes";
import { trainingDivisionToForm } from "@/features/training-division/utils/trainingDivisionDisplay";
import { toTrainingDivisionPayload, validateTrainingDivision, type TrainingDivisionFormErrors } from "@/features/training-division/validators/trainingDivisionValidators";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

interface TrainingDivisionEditorProps {
  division: TrainingDivision | null;
}

export function TrainingDivisionEditor({ division }: TrainingDivisionEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<TrainingDivisionFormValues>(division ? trainingDivisionToForm(division) : EMPTY_TRAINING_DIVISION_FORM);
  const [errors, setErrors] = useState<TrainingDivisionFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
  const isEdit = division !== null;

  function set<Key extends keyof TrainingDivisionFormValues>(key: Key, value: TrainingDivisionFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateTrainingDivision(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (division) await trainingDivisionService.update(division.id, toTrainingDivisionPayload(values));
      else await trainingDivisionService.store(toTrainingDivisionPayload(values));

      toast.success(isEdit ? "Divisão atualizada." : "Divisão criada.");
      router.push("/app/divisoes-treino");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar a divisão. Tente novamente.");
      }
      setIsSaving(false);
    }
  }

  return (
    <RecordFormPage
      title={isEdit ? "Editar divisão" : "Nova divisão"}
      description="Divisões usadas para organizar os treinos das fichas."
      backHref="/app/divisoes-treino"
      backLabel="Divisões de treino"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Dados da divisão" icon={ListChecks}>
        <TextField id="division-name" label="Nome" required placeholder="Ex.: Treino A" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
        <TextAreaField id="division-description" label="Descrição" placeholder="Ex.: Peito e tríceps" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
        <div className="flex items-center gap-3">
          <Switch id="division-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="division-active">Ativo</FieldLabel>
        </div>
      </FormBox>
    </RecordFormPage>
  );
}
