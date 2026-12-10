import { describe, expect, it } from "vitest";

import { EMPTY_EXERCISE_FORM, type Exercise } from "@/features/exercise/types/exerciseTypes";
import { filterExercises, optionName } from "@/features/exercise/utils/exerciseDisplay";
import { toExercisePayload, validateExercise } from "@/features/exercise/validators/exerciseValidators";

const exercise = (name: string, muscleGroupId: number): Exercise => ({ id: 1, name, description: null, imagePath: null, gifPath: null, videoPath: null, isActive: true, equipmentTypeId: 1, muscleGroupId });
const groups = [{ id: 1, name: "Peito" }, { id: 2, name: "Costas" }];

describe("validateExercise", () => {
  const valid = { ...EMPTY_EXERCISE_FORM, name: "Supino", muscleGroupId: "1", equipmentTypeId: "2" };

  it("aceita dados válidos", () => {
    expect(validateExercise(valid)).toEqual({});
  });

  it("exige nome, grupo e equipamento", () => {
    expect(Object.keys(validateExercise(EMPTY_EXERCISE_FORM)).sort()).toEqual(["equipmentTypeId", "muscleGroupId", "name"]);
  });

  it("valida o link do vídeo", () => {
    expect(validateExercise({ ...valid, videoPath: "abc" }).videoPath).toBeDefined();
    expect(validateExercise({ ...valid, videoPath: "https://youtu.be/x" })).toEqual({});
  });
});

describe("toExercisePayload", () => {
  it("converte ids e limpa vazios", () => {
    expect(toExercisePayload({ ...EMPTY_EXERCISE_FORM, name: " Supino ", muscleGroupId: "1", equipmentTypeId: "2" })).toEqual({
      name: "Supino", description: null, muscleGroupId: 1, equipmentTypeId: 2, videoPath: null, isActive: true,
    });
  });
});

describe("exerciseDisplay", () => {
  it("busca por nome e grupo muscular", () => {
    const list = [exercise("Supino", 1), exercise("Remada", 2)];
    expect(filterExercises(list, groups, "pei")).toHaveLength(1);
    expect(filterExercises(list, groups, "remada")).toHaveLength(1);
    expect(optionName(groups, 2)).toBe("Costas");
    expect(optionName(groups, 9)).toBe("-");
  });
});
