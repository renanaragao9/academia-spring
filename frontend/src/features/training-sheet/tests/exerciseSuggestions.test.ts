import { describe, expect, it } from "vitest";

import { missingSuggestions, SUGGESTED } from "@/features/training-sheet/utils/exerciseSuggestions";
import { newExercise } from "@/features/training-sheet/utils/trainingSheetDisplay";

describe("missingSuggestions", () => {
  it("preenche só os campos vazios", () => {
    expect(missingSuggestions(newExercise())).toEqual(SUGGESTED);
    expect(missingSuggestions({ ...newExercise(), series: "4", load: "35" })).toEqual({ repetitions: "10-12", restSeconds: "60" });
  });
});
