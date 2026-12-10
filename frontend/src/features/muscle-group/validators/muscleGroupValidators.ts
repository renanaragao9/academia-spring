import type { MuscleGroupFormValues, MuscleGroupPayload } from "@/features/muscle-group/types/muscleGroupTypes";

export type MuscleGroupFormErrors = Partial<Record<keyof MuscleGroupFormValues, string>>;

export function validateMuscleGroup(values: MuscleGroupFormValues): MuscleGroupFormErrors {
  const errors: MuscleGroupFormErrors = {};
  const name = values.name.trim();

  if (name.length < 1) errors.name = "Informe o nome do grupo.";
  else if (name.length > 255) errors.name = "O nome pode ter até 255 caracteres.";

  return errors;
}

export function toMuscleGroupPayload(values: MuscleGroupFormValues): MuscleGroupPayload {
  return { name: values.name.trim(), description: values.description.trim() || null, isActive: values.isActive };
}
