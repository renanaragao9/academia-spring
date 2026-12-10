import type { Exercise, ExerciseFormValues, Option } from "@/features/exercise/types/exerciseTypes";

export function optionName(options: readonly Option[], id: number): string {
  return options.find((option) => option.id === id)?.name ?? "-";
}

export function exerciseToForm(exercise: Exercise): ExerciseFormValues {
  return {
    name: exercise.name,
    description: exercise.description ?? "",
    muscleGroupId: String(exercise.muscleGroupId),
    equipmentTypeId: String(exercise.equipmentTypeId),
    videoPath: exercise.videoPath ?? "",
    isActive: exercise.isActive,
  };
}

export function filterExercises(exercises: readonly Exercise[], muscleGroups: readonly Option[], search: string): Exercise[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...exercises];

  return exercises.filter((exercise) => exercise.name.toLowerCase().includes(term) || optionName(muscleGroups, exercise.muscleGroupId).toLowerCase().includes(term));
}
