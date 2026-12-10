"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { TextAreaField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { exerciseService } from "@/features/exercise/services/exerciseService";
import { EMPTY_EXERCISE_FORM, type Exercise, type ExerciseFormValues, type Option } from "@/features/exercise/types/exerciseTypes";
import { exerciseToForm } from "@/features/exercise/utils/exerciseDisplay";
import { toExercisePayload, validateExercise, type ExerciseFormErrors } from "@/features/exercise/validators/exerciseValidators";
import { ApiError } from "@/lib/api/errors";

interface ExerciseFormDialogProps {
  exercise: Exercise | null;
  muscleGroups: Option[];
  equipmentTypes: Option[];
  onOpenChange: (open: boolean) => void;
}

interface OptionSelectProps {
  id: string;
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled: boolean;
}

function OptionSelect({ id, label, options, value, onChange, error, disabled }: OptionSelectProps) {
  return (
    <Field data-invalid={Boolean(error)}>
      <FieldLabel htmlFor={id}>{label} *</FieldLabel>
      <Select value={value} onValueChange={onChange} disabled={disabled || options.length === 0}>
        <SelectTrigger id={id} className="w-full" aria-invalid={Boolean(error)}>
          <SelectValue placeholder={options.length === 0 ? "Nenhum cadastrado" : "Selecione"} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.id} value={String(option.id)}>
              {option.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && <FieldError>{error}</FieldError>}
    </Field>
  );
}

export function ExerciseFormDialog({ exercise, muscleGroups, equipmentTypes, onOpenChange }: ExerciseFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<ExerciseFormValues>(exercise ? exerciseToForm(exercise) : EMPTY_EXERCISE_FORM);
  const [errors, setErrors] = useState<ExerciseFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = exercise !== null;

  function set<Key extends keyof ExerciseFormValues>(key: Key, value: ExerciseFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateExercise(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (exercise) await exerciseService.update(exercise.id, toExercisePayload(values));
      else await exerciseService.store(toExercisePayload(values));

      toast.success(isEdit ? "Exercício atualizado." : "Exercício criado.");
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name"), muscleGroupId: caught.firstError("muscleGroupId"), equipmentTypeId: caught.firstError("equipmentTypeId") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o exercício. Tente novamente.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar exercício" : "Incluir exercício"}
      description="Exercícios que podem entrar nas fichas de treino."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <TextField id="exercise-name" label="Nome" required placeholder="Ex.: Supino reto" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
      <div className="grid gap-4 sm:grid-cols-2">
        <OptionSelect id="exercise-muscle" label="Grupo muscular" options={muscleGroups} value={values.muscleGroupId} onChange={(value) => set("muscleGroupId", value)} error={errors.muscleGroupId} disabled={isSaving} />
        <OptionSelect id="exercise-equipment" label="Equipamento" options={equipmentTypes} value={values.equipmentTypeId} onChange={(value) => set("equipmentTypeId", value)} error={errors.equipmentTypeId} disabled={isSaving} />
      </div>
      <TextAreaField id="exercise-description" label="Descrição" placeholder="Como executar, dicas de postura..." value={values.description} onChange={(value) => set("description", value)} disabled={isSaving} />
      <TextField id="exercise-video" label="Vídeo" placeholder="https://..." value={values.videoPath} onChange={(value) => set("videoPath", value)} error={errors.videoPath} disabled={isSaving} />
      <div className="flex items-center gap-3">
        <Switch id="exercise-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
        <FieldLabel htmlFor="exercise-active">Ativo</FieldLabel>
      </div>
    </RecordFormDialog>
  );
}
