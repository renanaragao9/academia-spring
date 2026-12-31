import { describe, expect, it } from "vitest";

import { buildSheetDetail, periodStatus } from "@/features/training-sheet/utils/sheetDetail";

const exercise = (id: number, series: number | null, order: number) => ({ id, exerciseId: id, series, order, repetitions: "10", observation: null, load: null, restSeconds: null });

describe("buildSheetDetail", () => {
  it("ordena, resolve nomes e soma séries", () => {
    const detail = buildSheetDetail(
      { sheet: { id: 1, name: "A", startDate: null, endDate: null, isActive: true, studentId: 1 }, divisions: [{ id: 1, order: 1, trainingDivisionId: 5, exercises: [exercise(2, null, 2), exercise(1, 3, 1)] }] },
      {
        exercises: [{ id: 1, name: "Supino", description: null, imagePath: null, gifPath: null, videoPath: null, isActive: true, muscleGroupId: 7, equipmentTypeId: 8 }],
        muscleGroups: [{ id: 7, name: "Peito" }],
        equipmentTypes: [{ id: 8, name: "Barra" }],
        trainingDivisions: [{ id: 5, name: "Treino A" }],
      },
    );

    expect(detail.divisions[0].name).toBe("Treino A");
    expect(detail.divisions[0].exercises.map((item) => item.name)).toEqual(["Supino", "Exercício 2"]);
    expect(detail.divisions[0].muscleGroups).toEqual(["Peito"]);
    expect(detail.totalSeries).toBe(3);
    expect(detail.muscleSummary[0]).toEqual({ name: "Peito", series: 3 });
  });
});

describe("periodStatus", () => {
  it("descreve o prazo", () => {
    expect(periodStatus(null, "2026-12-30")).toBe("Sem data de término");
    expect(periodStatus("2026-12-30", "2026-12-30")).toBe("Termina hoje");
    expect(periodStatus("2027-01-01", "2026-12-30")).toBe("Faltam 2 dias");
    expect(periodStatus("2026-12-29", "2026-12-30")).toBe("Venceu há 1 dia");
  });
});
