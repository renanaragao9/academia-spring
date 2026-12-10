import type { EquipmentType, EquipmentTypeFormValues } from "@/features/equipment-type/types/equipmentTypeTypes";

export function equipmentTypeToForm(equipmentType: EquipmentType): EquipmentTypeFormValues {
  return { name: equipmentType.name, description: equipmentType.description ?? "", isActive: equipmentType.isActive };
}

export function filterEquipmentTypes(equipmentTypes: readonly EquipmentType[], search: string): EquipmentType[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...equipmentTypes];

  return equipmentTypes.filter((equipmentType) => equipmentType.name.toLowerCase().includes(term) || (equipmentType.description ?? "").toLowerCase().includes(term));
}
