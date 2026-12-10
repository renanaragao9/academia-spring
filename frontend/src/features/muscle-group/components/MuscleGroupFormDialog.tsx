"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { muscleGroupService } from "@/features/muscle-group/services/muscleGroupService";
import { EMPTY_MUSCLE_GROUP_FORM, type MuscleGroup, type MuscleGroupFormValues } from "@/features/muscle-group/types/muscleGroupTypes";
import { muscleGroupToForm } from "@/features/muscle-group/utils/muscleGroupDisplay";
import { toMuscleGroupPayload, validateMuscleGroup, type MuscleGroupFormErrors } from "@/features/muscle-group/validators/muscleGroupValidators";
import { ApiError } from "@/lib/api/errors";

interface MuscleGroupFormDialogProps {
  muscleGroup: MuscleGroup | null;
  onOpenChange: (open: boolean) => void;
}

export function MuscleGroupFormDialog({ muscleGroup, onOpenChange }: MuscleGroupFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<MuscleGroupFormValues>(muscleGroup ? muscleGroupToForm(muscleGroup) : EMPTY_MUSCLE_GROUP_FORM);
  const [errors, setErrors] = useState<MuscleGroupFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = muscleGroup !== null;

  function set<Key extends keyof MuscleGroupFormValues>(key: Key, value: MuscleGroupFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateMuscleGroup(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (muscleGroup) await muscleGroupService.update(muscleGroup.id, toMuscleGroupPayload(values));
      else await muscleGroupService.store(toMuscleGroupPayload(values));

      toast.success(isEdit ? "Grupo atualizado." : "Grupo criado.");
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o grupo. Tente novamente.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar grupo" : "Incluir grupo"}
      description="Grupos musculares trabalhados nos exercícios."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <TextField id="muscle-group-name" label="Nome" required placeholder="Ex.: Peito" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
      <TextAreaField id="muscle-group-description" label="Descrição" placeholder="Ex.: Peitoral maior e menor" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
      <div className="flex items-center gap-3">
        <Switch id="muscle-group-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
        <FieldLabel htmlFor="muscle-group-active">Ativo</FieldLabel>
      </div>
    </RecordFormDialog>
  );
}
