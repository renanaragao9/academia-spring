import type { EquipmentTypeFormValues, EquipmentTypePayload } from "@/features/equipment-type/types/equipmentTypeTypes";

export type EquipmentTypeFormErrors = Partial<Record<keyof EquipmentTypeFormValues, string>>;

export function validateEquipmentType(values: EquipmentTypeFormValues): EquipmentTypeFormErrors {
  const errors: EquipmentTypeFormErrors = {};
  const name = values.name.trim();

  if (name.length < 1) errors.name = "Informe o nome do tipo.";
  else if (name.length > 255) errors.name = "O nome pode ter até 255 caracteres.";

  return errors;
}

export function toEquipmentTypePayload(values: EquipmentTypeFormValues): EquipmentTypePayload {
  return { name: values.name.trim(), description: values.description.trim() || null, isActive: values.isActive };
}
