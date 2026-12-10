import type { TrainingDivisionFormValues, TrainingDivisionPayload } from "@/features/training-division/types/trainingDivisionTypes";

export type TrainingDivisionFormErrors = Partial<Record<keyof TrainingDivisionFormValues, string>>;

export function validateTrainingDivision(values: TrainingDivisionFormValues): TrainingDivisionFormErrors {
  const errors: TrainingDivisionFormErrors = {};
  const name = values.name.trim();

  if (name.length < 1) errors.name = "Informe o nome da divisão.";
  else if (name.length > 255) errors.name = "O nome pode ter até 255 caracteres.";

  return errors;
}

export function toTrainingDivisionPayload(values: TrainingDivisionFormValues): TrainingDivisionPayload {
  return { name: values.name.trim(), description: values.description.trim() || null, isActive: values.isActive };
}
