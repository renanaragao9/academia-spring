import { describe, expect, it } from "vitest";

import { EMPTY_MONTHLY_FEE_FORM, type MonthlyFee } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { feeSummary, filterMonthlyFees, formatIsoDate, monthlyFeeStats, monthlyFeeToForm, statusLabel, withNetPaid, withPlanAmount, withPlanDates } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { toMonthlyFeePayload, validateMonthlyFee } from "@/features/monthly-fee/validators/monthlyFeeValidators";
import { statusColor } from "@/lib/paymentStatus";

const valid = { ...EMPTY_MONTHLY_FEE_FORM, studentId: "1", planTypeId: "2", paymentTypeId: "3", startDate: "2026-12-01" };
const fee: MonthlyFee = { id: 1, status: "pending", overdue: false, datePayment: null, startDate: "2026-12-01", endDate: "2026-12-31", dueDate: "2026-12-01", fullPayment: 120, discountPayment: 20, amountPaid: null, studentId: 1, paymentTypeId: 3, planTypeId: 2 };

describe("validateMonthlyFee", () => {
  it("aceita só os obrigatórios", () => {
    expect(validateMonthlyFee(valid)).toEqual({});
  });

  it("exige aluno, plano, forma e início", () => {
    expect(Object.keys(validateMonthlyFee(EMPTY_MONTHLY_FEE_FORM)).sort()).toEqual(["paymentTypeId", "planTypeId", "startDate", "studentId"]);
  });

  it("recusa fim antes do início e valores inválidos", () => {
    expect(validateMonthlyFee({ ...valid, endDate: "2026-11-30" }).endDate).toBeDefined();
    expect(validateMonthlyFee({ ...valid, fullPayment: "abc" }).fullPayment).toBeDefined();
    expect(validateMonthlyFee({ ...valid, discountPayment: "1000000" }).discountPayment).toBeDefined();
  });
});

describe("toMonthlyFeePayload", () => {
  it("manda nulo no que ficou vazio para o backend usar o plano", () => {
    expect(toMonthlyFeePayload(valid)).toMatchObject({ studentId: 1, endDate: null, fullPayment: null, discountPayment: null, datePayment: null, amountPaid: null });
  });

  it("com data de pagamento e situação pendente, marca como paga", () => {
    expect(toMonthlyFeePayload({ ...valid, datePayment: "2026-12-10" }).status).toBe("paid");
    expect(toMonthlyFeePayload({ ...valid, datePayment: "2026-12-10", status: "canceled" }).status).toBe("canceled");
  });

  it("recusa desconto maior que o valor", () => {
    expect(validateMonthlyFee({ ...valid, fullPayment: "50", discountPayment: "80" }).discountPayment).toBeDefined();
  });

  it("converte valores", () => {
    expect(toMonthlyFeePayload({ ...valid, fullPayment: "1.200,50", discountPayment: "50" })).toMatchObject({ fullPayment: 1200.5, discountPayment: 50 });
  });
});

describe("withPlanDates", () => {
  const plans = [{ id: 2, name: "Mensal", periodDays: 30, amountBase: 99.9 }, { id: 5, name: "Avulso", periodDays: null, amountBase: null }];

  it("começa hoje e calcula o fim pelos dias do plano", () => {
    expect(withPlanDates({ ...valid, startDate: "" }, plans, "2026-12-31")).toMatchObject({ startDate: "2026-12-31", endDate: "2027-01-30" });
  });

  it("mantém o início escolhido e recalcula o fim", () => {
    expect(withPlanDates({ ...valid, endDate: "2026-12-05" }, plans, "2026-12-31")).toMatchObject({ startDate: "2026-12-01", endDate: "2026-12-31" });
  });

  it("usa o valor do plano e mantém o digitado quando o plano não tem valor", () => {
    expect(withPlanAmount({ ...valid, fullPayment: "50" }, plans).fullPayment).toBe("99,9");
    expect(withPlanAmount({ ...valid, planTypeId: "5", fullPayment: "50" }, plans).fullPayment).toBe("50");
  });

  it("não mexe no fim quando o plano não tem dias ou não foi escolhido", () => {
    expect(withPlanDates({ ...valid, planTypeId: "5", endDate: "2026-12-05" }, plans, "2026-12-31").endDate).toBe("2026-12-05");
    expect(withPlanDates({ ...valid, planTypeId: "", startDate: "" }, plans, "2026-12-31").startDate).toBe("");
  });
});

describe("withNetPaid", () => {
  const pending = { ...valid, fullPayment: "100", discountPayment: "20,50" };
  const paid = { ...pending, status: "paid", amountPaid: "79,5" };

  it("preenche o líquido só quando está paga", () => {
    expect(withNetPaid(pending, { ...pending, status: "paid" }).amountPaid).toBe("79,5");
    expect(withNetPaid(pending, pending).amountPaid).toBe("");
  });

  it("acompanha valor e desconto, mas preserva o valor digitado", () => {
    expect(withNetPaid(paid, { ...paid, discountPayment: "" }).amountPaid).toBe("100");
    const typed = { ...paid, amountPaid: "90" };
    expect(withNetPaid(typed, { ...typed, discountPayment: "" }).amountPaid).toBe("90");
  });

  it("limpa o automático quando a mensalidade volta a ficar sem pagamento", () => {
    expect(withNetPaid(paid, { ...paid, status: "pending" }).amountPaid).toBe("");
  });
});

describe("monthlyFeeDisplay", () => {
  it("mostra atrasada só se não paga", () => {
    expect(statusLabel({ status: "pending", overdue: true })).toBe("Atrasada");
    expect(statusLabel({ status: "paid", overdue: true })).toBe("Paga");
    expect(statusLabel({ status: "pending", overdue: false })).toBe("Pendente");
  });

  it("pinta paga de verde, pendente de amarelo, cancelada e atrasada de vermelho", () => {
    expect(statusColor({ status: "paid", overdue: false })).toContain("emerald");
    expect(statusColor({ status: "pending", overdue: false })).toContain("yellow");
    expect(statusColor({ status: "canceled", overdue: false })).toContain("destructive");
    expect(statusColor({ status: "pending", overdue: true })).toContain("destructive");
  });

  it("formata data e volta ao formulário", () => {
    expect(formatIsoDate(null)).toBe("-");
    expect(formatIsoDate("2026-12-01")).toBe("01/12/2026");
    expect(monthlyFeeToForm(fee)).toMatchObject({ studentId: "1", fullPayment: "120", discountPayment: "20", datePayment: "" });
  });

  it("filtra pelo nome do aluno", () => {
    const students = [{ id: 1, name: "Maria" }];
    expect(filterMonthlyFees([fee], students, "mar")).toHaveLength(1);
    expect(filterMonthlyFees([fee], students, "joao")).toHaveLength(0);
  });
});

describe("monthlyFeeStats", () => {
  it("agrupa atrasadas, a vencer, pendentes e recebidas do mês", () => {
    const fees: MonthlyFee[] = [
      { ...fee, id: 1, overdue: true, endDate: "2026-12-01", dueDate: "2026-12-01" },
      { ...fee, id: 2, dueDate: "2026-12-15" },
      { ...fee, id: 3, dueDate: "2027-02-01" },
      { ...fee, id: 4, status: "paid", datePayment: "2026-12-05", amountPaid: 100 },
      { ...fee, id: 5, status: "paid", datePayment: "2026-11-05", amountPaid: 100 },
      { ...fee, id: 6, status: "canceled" },
    ];

    expect(monthlyFeeStats(fees, "2026-12-10")).toEqual({ overdueCount: 1, overdueAmount: 100, pendingCount: 3, dueSoonCount: 1, toReceiveAmount: 300, paidMonthCount: 1, receivedMonthAmount: 100 });
  });
});

describe("feeSummary", () => {
  it("soma pagas e em aberto, sem as canceladas, e acha o próximo vencimento", () => {
    const fees: MonthlyFee[] = [
      { ...fee, id: 1, status: "paid", amountPaid: 90 },
      { ...fee, id: 2, status: "paid" },
      { ...fee, id: 3, overdue: true, dueDate: "2026-12-10" },
      { ...fee, id: 4, dueDate: "2027-02-01" },
      { ...fee, id: 5, dueDate: "2027-01-10", discountPayment: null },
      { ...fee, id: 6, status: "canceled", dueDate: "2027-01-02" },
    ];

    expect(feeSummary(fees, "2027-01-01")).toEqual({ paidCount: 2, paidAmount: 190, openCount: 3, openAmount: 320, overdueAmount: 100, next: { dueDate: "2027-01-10", amount: 120 } });
  });

  it("sem nada em aberto, não tem próximo vencimento", () => {
    expect(feeSummary([{ ...fee, status: "paid" }], "2027-01-01")).toMatchObject({ openCount: 0, openAmount: 0, next: null });
  });
});
