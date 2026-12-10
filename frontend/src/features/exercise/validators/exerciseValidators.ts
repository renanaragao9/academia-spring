import type { ExerciseFormValues, ExercisePayload } from "@/features/exercise/types/exerciseTypes";

export type ExerciseFormErrors = Partial<Record<keyof ExerciseFormValues, string>>;

function isUrl(value: string): boolean {
  try {
    return ["http:", "https:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

export function validateExercise(values: ExerciseFormValues): ExerciseFormErrors {
  const errors: ExerciseFormErrors = {};

  if (values.name.trim().length < 2) errors.name = "Informe o nome do exercício.";
  if (!values.muscleGroupId) errors.muscleGroupId = "Escolha o grupo muscular.";
  if (!values.equipmentTypeId) errors.equipmentTypeId = "Escolha o equipamento.";
  if (values.videoPath.trim() && !isUrl(values.videoPath.trim())) errors.videoPath = "Informe um link válido (https://...).";

  return errors;
}

export function toExercisePayload(values: ExerciseFormValues): ExercisePayload {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    muscleGroupId: Number(values.muscleGroupId),
    equipmentTypeId: Number(values.equipmentTypeId),
    videoPath: values.videoPath.trim() || null,
    isActive: values.isActive,
  };
}
