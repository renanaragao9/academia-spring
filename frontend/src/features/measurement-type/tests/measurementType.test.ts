import { describe, expect, it } from "vitest";

import { EMPTY_MEASUREMENT_TYPE_FORM, type MeasurementType } from "@/features/measurement-type/types/measurementTypeTypes";
import { filterMeasurementTypes } from "@/features/measurement-type/utils/measurementTypeDisplay";
import { toMeasurementTypePayload, validateMeasurementType } from "@/features/measurement-type/validators/measurementTypeValidators";

describe("validateMeasurementType", () => {
  it("exige nome", () => {
    expect(validateMeasurementType(EMPTY_MEASUREMENT_TYPE_FORM).name).toBeDefined();
    expect(validateMeasurementType({ ...EMPTY_MEASUREMENT_TYPE_FORM, name: "A" })).toEqual({});
  });
});

describe("toMeasurementTypePayload", () => {
  it("limpa campos", () => {
    expect(toMeasurementTypePayload({ name: " A ", description: " ", isActive: false })).toEqual({ name: "A", description: null, isActive: false });
  });
});

describe("filterMeasurementTypes", () => {
  it("busca por nome e descrição", () => {
    const list: MeasurementType[] = [
      { id: 1, name: "Pulso", description: "Em kg", isActive: true },
      { id: 2, name: "Altura", description: null, isActive: true },
    ];
    expect(filterMeasurementTypes(list, "kg")).toHaveLength(1);
    expect(filterMeasurementTypes(list, "u")).toHaveLength(2);
  });
});
