import "server-only";

import type { MeasurementType } from "@/features/measurement-type/types/measurementTypeTypes";
import { filterMeasurementTypes } from "@/features/measurement-type/utils/measurementTypeDisplay";
import { apiServer } from "@/lib/api/server";

export async function getMeasurementTypes({ search }: { search: string }): Promise<MeasurementType[]> {
  const found = filterMeasurementTypes(await apiServer<MeasurementType[]>("measurement-types"), search);
  return found;
}
