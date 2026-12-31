import { describe, expect, it } from "vitest";

import type { Assessment, FullAssessment } from "@/features/assessment/types/assessmentTypes";
import { assessmentStats, assessmentToForm, draftToForm, emptyAssessmentForm, filterAssessments, formatIsoDate, newItem, unitChoices } from "@/features/assessment/utils/assessmentDisplay";
import { hasErrors, toAssessmentPayload, toItemPayloads, validateAssessment } from "@/features/assessment/validators/assessmentValidators";

function filled() {
  const form = emptyAssessmentForm();
  form.studentId = "1";
  form.items = [{ ...newItem(), measurementTypeId: "2", value: "72,5", unit: " kg " }];
  return form;
}

describe("validateAssessment", () => {
  it("aceita aluno e uma medida completa", () => {
    expect(hasErrors(validateAssessment(filled()))).toBe(false);
  });

  it("exige aluno e medida válida", () => {
    const errors = validateAssessment(emptyAssessmentForm());
    expect(errors.studentId).toBeDefined();
    expect(Object.values(errors.itemRows)[0]).toMatchObject({ measurementTypeId: expect.any(String), value: expect.any(String) });
  });

  it("exige ao menos uma medida e fim depois do início", () => {
    expect(validateAssessment({ ...filled(), items: [] }).items).toBeDefined();
    expect(validateAssessment({ ...filled(), startDate: "2026-12-10", endDate: "2026-12-01" }).endDate).toBeDefined();
  });
});

describe("payloads", () => {
  it("converte cabeçalho e itens com ordem", () => {
    const form = { ...filled(), name: " Inicial " };
    expect(toAssessmentPayload(form)).toMatchObject({ studentId: 1, name: "Inicial", startDate: null });
    expect(toItemPayloads(form)).toEqual([{ id: null, measurementTypeId: 2, value: 72.5, unit: "kg", notes: null, order: 1 }]);
  });
});

describe("assessmentDisplay", () => {
  const assessment: Assessment = { id: 1, name: "Inicial", observations: null, startDate: "2026-12-01", endDate: null, isActive: true, studentId: 1 };

  it("volta ao formulário ordenando as medidas", () => {
    const full: FullAssessment = {
      assessment,
      items: [
        { id: 11, unit: "cm", notes: null, value: 90, order: 2, measurementTypeId: 4 },
        { id: 10, unit: "kg", notes: "jejum", value: 72.5, order: 1, measurementTypeId: 3 },
      ],
    };
    const form = assessmentToForm(full);
    expect(form.items.map((item) => item.id)).toEqual([10, 11]);
    expect(form.items[0]).toMatchObject({ value: "72,5", unit: "kg", notes: "jejum" });
  });

  it("formata data e filtra por aluno ou nome", () => {
    expect(formatIsoDate(null)).toBe("-");
    expect(formatIsoDate("2026-12-01")).toBe("01/12/2026");
    expect(filterAssessments([assessment], [{ id: 1, name: "Maria" }], "mar")).toHaveLength(1);
    expect(filterAssessments([assessment], [{ id: 1, name: "Maria" }], "inic")).toHaveLength(1);
    expect(filterAssessments([assessment], [{ id: 1, name: "Maria" }], "xyz")).toHaveLength(0);
  });
});

describe("unitChoices", () => {
  it("oferece as unidades padrão e mantém uma unidade antiga fora da lista", () => {
    const standard = unitChoices("kg").map((choice) => choice.value);
    expect(standard).toEqual(["none", "kg", "g", "m", "cm", "mm", "%", "kg/m²", "bpm", "mmHg"]);
    expect(unitChoices("").map((choice) => choice.value)).toEqual(standard);
    expect(unitChoices(" lb ").map((choice) => choice.value)).toEqual([...standard, "lb"]);
  });
});

describe("draftToForm", () => {
  const draft = (payload: string) => ({ id: 1, name: null, studentId: null, payload, updatedAt: "2026-12-31T10:00:00" });

  it("recupera medidas incompletas com chaves novas", () => {
    const saved = filled();
    saved.items = [saved.items[0], { ...newItem(), value: "90" }];
    const form = draftToForm(draft(JSON.stringify(saved)));

    expect(form.items.map((item) => item.value)).toEqual(["72,5", "90"]);
    const keys = [...form.items, newItem()].map((item) => item.key);
    expect(new Set(keys).size).toBe(3);
    expect(keys).not.toContain(saved.items[0].key);
  });

  it("volta ao formulário vazio quando o conteúdo é inválido", () => {
    expect(draftToForm(draft("{"))).toMatchObject({ studentId: "", items: [{ value: "" }] });
  });
});

describe("assessmentStats", () => {
  it("conta ativas, inativas, a reavaliar, atrasadas, novas e com observações", () => {
    const base: Assessment = { id: 1, name: "A", observations: null, startDate: "2026-11-01", endDate: "2027-03-01", isActive: true, studentId: 1 };
    const list: Assessment[] = [
      { ...base, id: 1, endDate: "2026-12-01" },
      { ...base, id: 2, endDate: "2026-12-15", observations: "ok" },
      { ...base, id: 3, isActive: false, startDate: "2026-12-02" },
      base,
    ];

    expect(assessmentStats(list, "2026-12-10")).toEqual({ total: 4, active: 3, inactive: 1, expiringSoon: 1, expired: 1, newThisMonth: 1, withNotes: 1 });
  });
});
