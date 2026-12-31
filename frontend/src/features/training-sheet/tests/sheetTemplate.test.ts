import { describe, expect, it } from "vitest";

import { fromTemplatePayload, mergeDivisions, templateCounts, toTemplatePayload } from "@/features/training-sheet/utils/sheetTemplate";
import { newDivision, newExercise } from "@/features/training-sheet/utils/trainingSheetDisplay";

const options = { trainingDivisions: [{ id: 5, name: "A" }], exercises: [{ id: 9, name: "Supino" }] };

describe("sheetTemplate", () => {
  const division = { ...newDivision(), id: 1, trainingDivisionId: "5", exercises: [{ ...newExercise(), id: 2, exerciseId: "9", series: "3" }] };

  it("guarda sem ids da ficha e recria com chaves novas", () => {
    const payload = toTemplatePayload([division, newDivision()]);
    const [loaded, ...rest] = fromTemplatePayload(payload, options);

    expect(rest).toEqual([]);
    expect(loaded.id).toBeNull();
    expect(loaded.key).not.toBe(division.key);
    expect(loaded.exercises[0]).toMatchObject({ id: null, exerciseId: "9", series: "3" });
  });

  it("limpa exercício que não existe mais", () => {
    const [loaded] = fromTemplatePayload(toTemplatePayload([division]), { ...options, exercises: [] });

    expect(loaded.exercises[0].exerciseId).toBe("");
  });

  it("resume o conteúdo", () => {
    expect(templateCounts(toTemplatePayload([division]))).toEqual({ divisions: 1, exercises: 1 });
    expect(templateCounts("x")).toEqual({ divisions: 0, exercises: 0 });
  });

  it("acrescenta sem apagar o que já foi preenchido", () => {
    expect(mergeDivisions([newDivision()], [division])).toEqual([division]);
    expect(mergeDivisions([division], [division])).toHaveLength(2);
  });
});
