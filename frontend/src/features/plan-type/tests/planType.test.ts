import { describe, expect, it } from "vitest";

import { EMPTY_PLAN_TYPE_FORM, type PlanType } from "@/features/plan-type/types/planTypeTypes";
import { filterPlanTypes } from "@/features/plan-type/utils/planTypeDisplay";
import { toPlanTypePayload, validatePlanType } from "@/features/plan-type/validators/planTypeValidators";

describe("validatePlanType", () => {
  it("exige nome", () => {
    expect(validatePlanType(EMPTY_PLAN_TYPE_FORM).name).toBeDefined();
    expect(validatePlanType({ ...EMPTY_PLAN_TYPE_FORM, name: "A" })).toEqual({});
  });
});

describe("valor e duração", () => {
  const base = { ...EMPTY_PLAN_TYPE_FORM, name: "Mensal" };

  it("converte valor em formato brasileiro", () => {
    expect(toPlanTypePayload({ ...base, amountBase: "1.234,50", periodDays: "30" })).toMatchObject({ amountBase: 1234.5, periodDays: 30 });
  });

  it("recusa valor e dias inválidos", () => {
    expect(validatePlanType({ ...base, amountBase: "abc" }).amountBase).toBeDefined();
    expect(validatePlanType({ ...base, amountBase: "1000000" }).amountBase).toBeDefined();
    expect(validatePlanType({ ...base, periodDays: "1,5" }).periodDays).toBeDefined();
    expect(validatePlanType({ ...base, amountBase: "120,00", periodDays: "30" })).toEqual({});
  });
});

describe("toPlanTypePayload", () => {
  it("limpa campos", () => {
    expect(toPlanTypePayload({ ...EMPTY_PLAN_TYPE_FORM, name: " A ", description: " ", isActive: false })).toEqual({ name: "A", description: null, amountBase: null, periodDays: null, isActive: false });
  });
});

describe("filterPlanTypes", () => {
  it("busca por nome e descrição", () => {
    const list: PlanType[] = [
      { id: 1, name: "Mensal", description: "Três meses", amountBase: 300, periodDays: 90, isActive: true },
      { id: 2, name: "Trimestral", description: null, amountBase: null, periodDays: null, isActive: true },
    ];
    expect(filterPlanTypes(list, "três")).toHaveLength(1);
    expect(filterPlanTypes(list, "a")).toHaveLength(2);
  });
});
