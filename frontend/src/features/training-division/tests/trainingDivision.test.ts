import { describe, expect, it } from "vitest";

import { EMPTY_TRAINING_DIVISION_FORM, type TrainingDivision } from "@/features/training-division/types/trainingDivisionTypes";
import { filterTrainingDivisions } from "@/features/training-division/utils/trainingDivisionDisplay";
import { toTrainingDivisionPayload, validateTrainingDivision } from "@/features/training-division/validators/trainingDivisionValidators";

describe("validateTrainingDivision", () => {
  it("exige nome", () => {
    expect(validateTrainingDivision(EMPTY_TRAINING_DIVISION_FORM).name).toBeDefined();
    expect(validateTrainingDivision({ ...EMPTY_TRAINING_DIVISION_FORM, name: "A" })).toEqual({});
  });
});

describe("toTrainingDivisionPayload", () => {
  it("limpa campos", () => {
    expect(toTrainingDivisionPayload({ name: " A ", description: " ", isActive: false })).toEqual({ name: "A", description: null, isActive: false });
  });
});

describe("filterTrainingDivisions", () => {
  it("busca por nome e descrição", () => {
    const list: TrainingDivision[] = [
      { id: 1, name: "Treino A", description: "Peito", isActive: true },
      { id: 2, name: "Treino B", description: null, isActive: true },
    ];
    expect(filterTrainingDivisions(list, "peito")).toHaveLength(1);
    expect(filterTrainingDivisions(list, "treino")).toHaveLength(2);
  });
});
