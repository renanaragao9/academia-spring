"use client";

import { Layers } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { TextAreaField, TextField } from "@/components/FormFields";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { muscleGroupService } from "@/features/muscle-group/services/muscleGroupService";
import { EMPTY_MUSCLE_GROUP_FORM, type MuscleGroup, type MuscleGroupFormValues } from "@/features/muscle-group/types/muscleGroupTypes";
import { muscleGroupToForm } from "@/features/muscle-group/utils/muscleGroupDisplay";
import { toMuscleGroupPayload, validateMuscleGroup, type MuscleGroupFormErrors } from "@/features/muscle-group/validators/muscleGroupValidators";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

interface MuscleGroupEditorProps {
  muscleGroup: MuscleGroup | null;
}

export function MuscleGroupEditor({ muscleGroup }: MuscleGroupEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<MuscleGroupFormValues>(muscleGroup ? muscleGroupToForm(muscleGroup) : EMPTY_MUSCLE_GROUP_FORM);
  const [errors, setErrors] = useState<MuscleGroupFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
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
      router.push("/app/grupos-musculares");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o grupo. Tente novamente.");
      }
      setIsSaving(false);
    }
  }

  return (
    <RecordFormPage
      title={isEdit ? "Editar grupo" : "Novo grupo"}
      description="Grupos musculares trabalhados nos exercícios."
      backHref="/app/grupos-musculares"
      backLabel="Grupos musculares"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Dados do grupo" icon={Layers}>
        <TextField id="muscle-group-name" label="Nome" required placeholder="Ex.: Peito" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
        <TextAreaField id="muscle-group-description" label="Descrição" placeholder="Ex.: Peitoral maior e menor" value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
        <div className="flex items-center gap-3">
          <Switch id="muscle-group-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="muscle-group-active">Ativo</FieldLabel>
        </div>
      </FormBox>
    </RecordFormPage>
  );
}
