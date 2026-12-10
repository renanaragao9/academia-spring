import type { MuscleGroup, MuscleGroupFormValues } from "@/features/muscle-group/types/muscleGroupTypes";

export function muscleGroupToForm(muscleGroup: MuscleGroup): MuscleGroupFormValues {
  return { name: muscleGroup.name, description: muscleGroup.description ?? "", isActive: muscleGroup.isActive };
}

export function filterMuscleGroups(muscleGroups: readonly MuscleGroup[], search: string): MuscleGroup[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...muscleGroups];

  return muscleGroups.filter((muscleGroup) => muscleGroup.name.toLowerCase().includes(term) || (muscleGroup.description ?? "").toLowerCase().includes(term));
}
