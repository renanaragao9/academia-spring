import type { MeasurementType, MeasurementTypeFormValues } from "@/features/measurement-type/types/measurementTypeTypes";

export function measurementTypeToForm(measurementType: MeasurementType): MeasurementTypeFormValues {
  return { name: measurementType.name, description: measurementType.description ?? "", isActive: measurementType.isActive };
}

export function filterMeasurementTypes(measurementTypes: readonly MeasurementType[], search: string): MeasurementType[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...measurementTypes];

  return measurementTypes.filter((measurementType) => measurementType.name.toLowerCase().includes(term) || (measurementType.description ?? "").toLowerCase().includes(term));
}
