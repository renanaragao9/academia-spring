import "server-only";

import type { EquipmentType } from "@/features/equipment-type/types/equipmentTypeTypes";
import { filterEquipmentTypes } from "@/features/equipment-type/utils/equipmentTypeDisplay";
import { apiServer } from "@/lib/api/server";

export async function getEquipmentTypes({ search }: { search: string }): Promise<EquipmentType[]> {
  const found = filterEquipmentTypes(await apiServer<EquipmentType[]>("equipment-types"), search);
  return found;
}
