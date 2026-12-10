import { describe, expect, it } from "vitest";

import { EMPTY_MUSCLE_GROUP_FORM, type MuscleGroup } from "@/features/muscle-group/types/muscleGroupTypes";
import { filterMuscleGroups } from "@/features/muscle-group/utils/muscleGroupDisplay";
import { toMuscleGroupPayload, validateMuscleGroup } from "@/features/muscle-group/validators/muscleGroupValidators";

describe("validateMuscleGroup", () => {
  it("exige nome", () => {
    expect(validateMuscleGroup(EMPTY_MUSCLE_GROUP_FORM).name).toBeDefined();
    expect(validateMuscleGroup({ ...EMPTY_MUSCLE_GROUP_FORM, name: "A" })).toEqual({});
  });
});

describe("toMuscleGroupPayload", () => {
  it("limpa campos", () => {
    expect(toMuscleGroupPayload({ name: " A ", description: " ", isActive: false })).toEqual({ name: "A", description: null, isActive: false });
  });
});

describe("filterMuscleGroups", () => {
  it("busca por nome e descrição", () => {
    const list: MuscleGroup[] = [
      { id: 1, name: "Peito", description: "Superior", isActive: true },
      { id: 2, name: "Costas", description: null, isActive: true },
    ];
    expect(filterMuscleGroups(list, "peito")).toHaveLength(1);
    expect(filterMuscleGroups(list, "o")).toHaveLength(2);
  });
});
