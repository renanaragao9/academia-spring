import { describe, expect, it } from "vitest";

import { buildSheetDetail, periodStatus, sheetOverview, sheetSummaries } from "@/features/training-sheet/utils/sheetDetail";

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
    expect(detail.divisions[0].exercises.map((item) => item.name)).toEqual(["Supino", "Exercício removido"]);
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

describe("sheetSummaries", () => {
  const sheet = { id: 1, name: "A", startDate: null, endDate: "2027-01-03", isActive: true, studentId: 1 };
  const divisions = [
    { id: 20, order: 2, trainingDivisionId: 6, exercises: [] },
    { id: 10, order: 1, trainingDivisionId: 5, exercises: [exercise(1, 3, 1)] },
  ];

  it("lista os treinos em ordem, com a quantidade de exercícios e o prazo", () => {
    expect(sheetSummaries([{ sheet, divisions }], [{ id: 5, name: "Treino A" }, { id: 6, name: "Treino B" }], "2027-01-01")).toEqual({
      1: { trainings: [{ id: 10, name: "Treino A", value: "1 exercício" }, { id: 20, name: "Treino B", value: "0 exercícios" }], deadline: "Faltam 2 dias" },
    });
  });

  it("não mostra prazo em ficha inativa", () => {
    expect(sheetSummaries([{ sheet: { ...sheet, isActive: false }, divisions: [] }], [], "2027-01-01")[1].deadline).toBeNull();
  });
});

describe("sheetOverview", () => {
  const full = (id: number, name: string, endDate: string | null, isActive = true) => ({
    sheet: { id, name, startDate: null, endDate, isActive, studentId: 1 },
    divisions: [{ id, order: 1, trainingDivisionId: 5, exercises: [exercise(1, 3, 1), exercise(2, null, 2)] }],
  });

  it("usa a ficha ativa que termina por último e soma exercícios e séries", () => {
    expect(sheetOverview([full(1, "Antiga", "2026-12-20"), full(2, "Atual", "2027-01-03"), full(3, "Parada", null, false)], "2027-01-01")).toEqual({
      current: { name: "Atual", deadline: "Faltam 2 dias", isExpired: false, trainings: 1, exercises: 2, series: 3 },
      activeCount: 2,
    });
  });

  it("avisa quando a ficha atual venceu e quando não há ficha ativa", () => {
    expect(sheetOverview([full(1, "Antiga", "2026-12-31")], "2027-01-01").current).toMatchObject({ deadline: "Venceu há 1 dia", isExpired: true });
    expect(sheetOverview([full(1, "Parada", null, false)], "2027-01-01")).toEqual({ current: null, activeCount: 0 });
  });
});
