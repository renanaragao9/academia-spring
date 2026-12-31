import { describe, expect, it } from "vitest";

import { lowestMonthlyAmount, planGroups, planOffers } from "@/features/tablet/utils/planOffers";

const plan = (id: number, name: string, amount: number | null, periodDays: number | null) => ({ id, name, description: null, amount, periodDays });
const plans = [plan(1, "Diária", 20, 1), plan(2, "Estudante", 80, 30), plan(3, "Mensal", 100, 30), plan(4, "Semestral", 500, 180), plan(5, "Anual", 900, 365)];

describe("planOffers", () => {
  it("calcula duração, valor por mês e economia sobre o plano mensal", () => {
    const annual = planOffers(plans)[4];

    expect([annual.duration, annual.monthlyAmount]).toEqual(["12 meses", 75]);
    expect(annual.savings).toEqual({ amount: 300, percent: 25, comparedTo: "Mensal" });
  });

  it("destaca só o plano longo com menor valor por mês", () => {
    expect(planOffers(plans).filter((offer) => offer.isBestValue).map((offer) => offer.plan.name)).toEqual(["Anual"]);
  });

  it("não promete economia sem plano mensal, sem valor ou quando sai mais caro", () => {
    expect(planOffers([plans[4]])[0].savings).toBeNull();
    expect(planOffers(plans.map((item) => ({ ...item, amount: null }))).every((offer) => !offer.savings && !offer.isBestValue && offer.monthlyAmount === null)).toBe(true);
    expect(planOffers([plans[2], plan(6, "Trimestral", 330, 90)])[1].savings).toBeNull();
  });

  it("acha o menor valor por mês", () => {
    expect(lowestMonthlyAmount(planOffers(plans))).toBe(75);
    expect(lowestMonthlyAmount(planOffers([plans[0]]))).toBeNull();
  });

  it("separa planos de poucos dias", () => {
    const groups = planGroups(planOffers([...plans, plan(7, "Livre", 50, null)]));

    expect(groups.map((group) => group.offers.map((offer) => offer.plan.name))).toEqual([["Estudante", "Mensal", "Semestral", "Anual", "Livre"], ["Diária"]]);
    expect(planOffers([plans[0]])[0].duration).toBe("1 dia");
  });
});
