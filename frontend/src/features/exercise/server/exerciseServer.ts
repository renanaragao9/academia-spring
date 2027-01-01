import "server-only";

import type { Exercise, Option } from "@/features/exercise/types/exerciseTypes";
import { filterExercises } from "@/features/exercise/utils/exerciseDisplay";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";

async function options(path: string): Promise<Option[]> {
  try {
    return (await apiServer<Option[]>(path)).map(({ id, name, isActive }) => ({ id, name, isActive }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}

export const getMuscleGroups = () => options("muscle-groups");

export const getEquipmentTypes = () => options("equipment-types");

export async function getExercises({ search, muscleGroups }: { search: string; muscleGroups: Option[] }): Promise<Exercise[]> {
  const found = filterExercises(await apiServer<Exercise[]>("exercises"), muscleGroups, search);
  return found;
}
