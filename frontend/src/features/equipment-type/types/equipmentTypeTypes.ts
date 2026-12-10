export interface EquipmentType {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface EquipmentTypeFormValues {
  name: string;
  description: string;
  isActive: boolean;
}

export const EMPTY_EQUIPMENT_TYPE_FORM: EquipmentTypeFormValues = { name: "", description: "", isActive: true };

export interface EquipmentTypePayload {
  name: string;
  description: string | null;
  isActive: boolean;
}
