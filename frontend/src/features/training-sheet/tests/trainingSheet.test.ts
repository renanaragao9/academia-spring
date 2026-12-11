import { describe, expect, it } from "vitest";

import type { FullTrainingSheet, TrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import { emptyTrainingSheetForm, filterTrainingSheets, newDivision, newExercise, sheetStats, trainingSheetToForm } from "@/features/training-sheet/utils/trainingSheetDisplay";
import { hasErrors, toDivisionPayloads, toSheetPayload, validateTrainingSheet } from "@/features/training-sheet/validators/trainingSheetValidators";

function filled() {
  const form = emptyTrainingSheetForm();
  form.studentId = "1";
  form.name = " Hipertrofia ";
  form.divisions = [{ ...newDivision(), trainingDivisionId: "5", exercises: [{ ...newExercise(), exerciseId: "9", series: "3", repetitions: " 10-12 ", load: "22,5", restSeconds: "60" }] }];
  return form;
}

describe("validateTrainingSheet", () => {
  it("aceita ficha completa", () => {
    expect(hasErrors(validateTrainingSheet(filled()))).toBe(false);
  });

  it("exige aluno, nome, divisão e exercício", () => {
    const errors = validateTrainingSheet(emptyTrainingSheetForm());
    expect(errors.studentId).toBeDefined();
    expect(errors.name).toBeDefined();
    expect(Object.keys(errors.divisionRows)).toHaveLength(1);
    expect(Object.values(errors.exerciseRows)[0]?.exerciseId).toBeDefined();
  });

  it("recusa números inválidos e ficha sem divisões", () => {
    const form = filled();
    form.divisions[0].exercises[0] = { ...form.divisions[0].exercises[0], series: "1,5", load: "10000", restSeconds: "abc" };
    const row = Object.values(validateTrainingSheet(form).exerciseRows)[0];
    expect(row).toMatchObject({ series: expect.any(String), load: expect.any(String), restSeconds: expect.any(String) });
    expect(validateTrainingSheet({ ...filled(), divisions: [] }).divisions).toBeDefined();
  });

  it("fim antes do início é erro", () => {
    expect(validateTrainingSheet({ ...filled(), startDate: "2026-12-10", endDate: "2026-12-01" }).endDate).toBeDefined();
  });
});

describe("payloads", () => {
  it("converte cabeçalho, divisões e exercícios com ordem", () => {
    const form = filled();
    expect(toSheetPayload(form)).toMatchObject({ studentId: 1, name: "Hipertrofia", startDate: null });
    expect(toDivisionPayloads(form)).toEqual([
      { id: null, trainingDivisionId: 5, order: 1, exercises: [{ id: null, exerciseId: 9, series: 3, repetitions: "10-12", load: 22.5, restSeconds: 60, observation: null, order: 1 }] },
    ]);
  });
});

describe("trainingSheetToForm / filter", () => {
  const full: FullTrainingSheet = {
    sheet: { id: 1, name: "Hipertrofia", startDate: null, endDate: null, isActive: true, studentId: 1 },
    divisions: [
      { id: 21, order: 2, trainingDivisionId: 6, exercises: [] },
      { id: 20, order: 1, trainingDivisionId: 5, exercises: [
        { id: 31, repetitions: "10", observation: null, load: 22.5, restSeconds: 60, series: 3, order: 2, exerciseId: 8 },
        { id: 30, repetitions: null, observation: "lento", load: null, restSeconds: null, series: null, order: 1, exerciseId: 7 },
      ] },
    ],
  };

  it("ordena divisões e exercícios e preenche texto", () => {
    const form = trainingSheetToForm(full);
    expect(form.divisions.map((division) => division.id)).toEqual([20, 21]);
    expect(form.divisions[0].exercises.map((exercise) => exercise.id)).toEqual([30, 31]);
    expect(form.divisions[0].exercises[1]).toMatchObject({ series: "3", load: "22,5", restSeconds: "60", repetitions: "10" });
  });

  it("filtra por ficha ou aluno", () => {
    const students = [{ id: 1, name: "Maria" }];
    expect(filterTrainingSheets([full.sheet], students, "hiper")).toHaveLength(1);
    expect(filterTrainingSheets([full.sheet], students, "mar")).toHaveLength(1);
    expect(filterTrainingSheets([full.sheet], students, "xyz")).toHaveLength(0);
  });
});

describe("sheetStats", () => {
  it("conta ativas, inativas, vencendo, vencidas, novas e sem fim", () => {
    const base: TrainingSheet = { id: 1, name: "A", startDate: "2026-11-01", endDate: "2027-03-01", isActive: true, studentId: 1 };
    const sheets: TrainingSheet[] = [
      { ...base, id: 1, endDate: "2026-12-01" },
      { ...base, id: 2, endDate: "2026-12-15" },
      { ...base, id: 3, isActive: false, startDate: "2026-12-02" },
      { ...base, id: 4, endDate: null, startDate: null },
      base,
    ];

    expect(sheetStats(sheets, "2026-12-10")).toEqual({ total: 5, active: 4, inactive: 1, expiringSoon: 1, expired: 1, newThisMonth: 1, noEnd: 1 });
  });
});
