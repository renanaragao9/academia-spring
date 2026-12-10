import type { TrainingDivision, TrainingDivisionFormValues } from "@/features/training-division/types/trainingDivisionTypes";

export function trainingDivisionToForm(division: TrainingDivision): TrainingDivisionFormValues {
  return { name: division.name, description: division.description ?? "", isActive: division.isActive };
}

export function filterTrainingDivisions(divisions: readonly TrainingDivision[], search: string): TrainingDivision[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...divisions];

  return divisions.filter((division) => division.name.toLowerCase().includes(term) || (division.description ?? "").toLowerCase().includes(term));
}
