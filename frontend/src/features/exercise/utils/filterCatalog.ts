import type { Catalog } from "@/features/exercise/types/exerciseTypes";

function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function filterCatalog(catalog: Catalog, search: string, group: string | null) {
  const term = normalize(search);

  return catalog.muscleGroups
    .filter((muscleGroup) => group === null || muscleGroup.name === group)
    .map((muscleGroup) => ({
      name: muscleGroup.name,
      exercises: catalog.exercises.filter(
        (exercise) => exercise.muscleGroup === muscleGroup.name && [exercise.name, exercise.muscleGroup, exercise.equipmentType].some((text) => normalize(text).includes(term)),
      ),
    }))
    .filter((section) => section.exercises.length > 0);
}
