import "server-only";

import type { PlanType } from "@/features/plan-type/types/planTypeTypes";
import { filterPlanTypes } from "@/features/plan-type/utils/planTypeDisplay";
import { apiServer } from "@/lib/api/server";

export async function getPlanTypes({ search }: { search: string }): Promise<PlanType[]> {
  const found = filterPlanTypes(await apiServer<PlanType[]>("plan-types"), search);
  return found;
}
