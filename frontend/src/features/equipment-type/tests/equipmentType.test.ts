import { describe, expect, it } from "vitest";

import { EMPTY_EQUIPMENT_TYPE_FORM, type EquipmentType } from "@/features/equipment-type/types/equipmentTypeTypes";
import { filterEquipmentTypes } from "@/features/equipment-type/utils/equipmentTypeDisplay";
import { toEquipmentTypePayload, validateEquipmentType } from "@/features/equipment-type/validators/equipmentTypeValidators";

describe("validateEquipmentType", () => {
  it("exige nome", () => {
    expect(validateEquipmentType(EMPTY_EQUIPMENT_TYPE_FORM).name).toBeDefined();
    expect(validateEquipmentType({ ...EMPTY_EQUIPMENT_TYPE_FORM, name: "A" })).toEqual({});
  });
});

describe("toEquipmentTypePayload", () => {
  it("limpa campos", () => {
    expect(toEquipmentTypePayload({ name: " A ", description: " ", isActive: false })).toEqual({ name: "A", description: null, isActive: false });
  });
});

describe("filterEquipmentTypes", () => {
  it("busca por nome e descrição", () => {
    const list: EquipmentType[] = [
      { id: 1, name: "Halteres", description: "Pesos livres", isActive: true },
      { id: 2, name: "Barra", description: null, isActive: true },
    ];
    expect(filterEquipmentTypes(list, "livres")).toHaveLength(1);
    expect(filterEquipmentTypes(list, "a")).toHaveLength(2);
  });
});
