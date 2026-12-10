import type { MeasurementTypeFormValues, MeasurementTypePayload } from "@/features/measurement-type/types/measurementTypeTypes";

export type MeasurementTypeFormErrors = Partial<Record<keyof MeasurementTypeFormValues, string>>;

export function validateMeasurementType(values: MeasurementTypeFormValues): MeasurementTypeFormErrors {
  const errors: MeasurementTypeFormErrors = {};
  const name = values.name.trim();

  if (name.length < 1) errors.name = "Informe o nome do tipo.";
  else if (name.length > 255) errors.name = "O nome pode ter até 255 caracteres.";

  return errors;
}

export function toMeasurementTypePayload(values: MeasurementTypeFormValues): MeasurementTypePayload {
  return { name: values.name.trim(), description: values.description.trim() || null, isActive: values.isActive };
}
