import "server-only";

import type { MuscleGroup } from "@/features/muscle-group/types/muscleGroupTypes";
import { filterMuscleGroups } from "@/features/muscle-group/utils/muscleGroupDisplay";
import { apiServer } from "@/lib/api/server";

export async function getMuscleGroups({ search }: { search: string }): Promise<MuscleGroup[]> {
  const found = filterMuscleGroups(await apiServer<MuscleGroup[]>("muscle-groups"), search);
  return found;
}
