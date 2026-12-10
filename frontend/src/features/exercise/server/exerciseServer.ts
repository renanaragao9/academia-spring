import "server-only";

import type { Exercise, Option } from "@/features/exercise/types/exerciseTypes";
import { filterExercises } from "@/features/exercise/utils/exerciseDisplay";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import type { ApiPage } from "@/lib/api/types";

const PER_PAGE = 15;

async function options(path: string): Promise<Option[]> {
  try {
    return (await apiServer<Option[]>(path)).map(({ id, name }) => ({ id, name }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}

export const getMuscleGroups = () => options("muscle-groups");

export const getEquipmentTypes = () => options("equipment-types");

export async function getExercises({ page, search, muscleGroups }: { page: number; search: string; muscleGroups: Option[] }): Promise<ApiPage<Exercise>> {
  const found = filterExercises(await apiServer<Exercise[]>("exercises"), muscleGroups, search);
  const lastPage = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const current = Math.min(page, lastPage);
  const from = (current - 1) * PER_PAGE;
  const data = found.slice(from, from + PER_PAGE);

  return {
    data,
    meta: { current_page: current, last_page: lastPage, per_page: PER_PAGE, total: found.length, from: data.length ? from + 1 : null, to: data.length ? from + data.length : null },
  };
}
