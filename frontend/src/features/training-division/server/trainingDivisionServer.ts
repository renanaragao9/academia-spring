import "server-only";

import type { TrainingDivision } from "@/features/training-division/types/trainingDivisionTypes";
import { filterTrainingDivisions } from "@/features/training-division/utils/trainingDivisionDisplay";
import { apiServer } from "@/lib/api/server";

export async function getTrainingDivisions({ search }: { search: string }): Promise<TrainingDivision[]> {
  const found = filterTrainingDivisions(await apiServer<TrainingDivision[]>("training-divisions"), search);
  return found;
}
