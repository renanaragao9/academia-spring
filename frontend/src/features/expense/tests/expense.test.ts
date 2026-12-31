import { describe, expect, it } from "vitest";

import { EMPTY_EXPENSE_FORM, type Expense } from "@/features/expense/types/expenseTypes";
import { expenseStats, expenseStatus, expenseToForm, filterExpenses, formatIsoDate, optionName, withPaidAmount } from "@/features/expense/utils/expenseDisplay";
import { toExpensePayload, validateExpense } from "@/features/expense/validators/expenseValidators";

const valid = { ...EMPTY_EXPENSE_FORM, expenseTypeId: "1", dateMaturity: "2026-12-31", totalAmount: "1.500,50" };

describe("validateExpense", () => {
  it("aceita dados válidos", () => {
    expect(validateExpense(valid)).toEqual({});
  });

  it("exige tipo, vencimento e valor", () => {
    expect(Object.keys(validateExpense(EMPTY_EXPENSE_FORM)).sort()).toEqual(["dateMaturity", "expenseTypeId", "totalAmount"]);
  });

  it("recusa data impossível e valor enorme", () => {
    expect(validateExpense({ ...valid, dateMaturity: "2026-02-31" }).dateMaturity).toBeDefined();
    expect(validateExpense({ ...valid, totalAmount: "100000000" }).totalAmount).toBeDefined();
  });
});

describe("toExpensePayload", () => {
  it("converte valor e ids", () => {
    expect(toExpensePayload({ ...valid, description: " Aluguel " })).toEqual({
      type: "fixed", status: "pending", description: "Aluguel", dateMaturity: "2026-12-31", totalAmount: 1500.5, datePayment: null, amountPaid: null, expenseTypeId: 1,
    });
  });
});

describe("withPaidAmount", () => {
  const paid = { ...valid, status: "paid", datePayment: "2026-12-30", amountPaid: "1.500,50" };

  it("preenche com o valor da despesa ao marcar como paga e acompanha mudanças", () => {
    expect(withPaidAmount(valid, { ...valid, status: "paid" }).amountPaid).toBe("1.500,50");
    expect(withPaidAmount(paid, { ...paid, totalAmount: "900" }).amountPaid).toBe("900");
  });

  it("preserva o valor digitado e limpa ao deixar de ser paga", () => {
    const typed = { ...paid, amountPaid: "1.600" };
    expect(withPaidAmount(typed, { ...typed, totalAmount: "900" }).amountPaid).toBe("1.600");
    expect(withPaidAmount(paid, { ...paid, status: "pending" })).toMatchObject({ datePayment: "", amountPaid: "" });
  });

  it("envia o pagamento só quando está paga", () => {
    expect(toExpensePayload(paid)).toMatchObject({ datePayment: "2026-12-30", amountPaid: 1500.5 });
    expect(toExpensePayload({ ...paid, status: "canceled" })).toMatchObject({ datePayment: null, amountPaid: null });
  });
});

describe("expenseDisplay", () => {
  const expense: Expense = { id: 1, type: "fixed", status: "paid", description: "Aluguel de junho", dateMaturity: "2026-06-05", totalAmount: 1500.5, datePayment: null, amountPaid: null, expenseTypeId: 2 };
  const types = [{ id: 2, name: "Aluguel" }];

  it("formata data, situação e nomes", () => {
    expect(formatIsoDate("2026-06-05")).toBe("05/06/2026");
    expect(optionName(types, 9)).toBe("-");
  });

  it("mostra atrasada só na pendente vencida", () => {
    expect(expenseStatus({ status: "pending", dateMaturity: "2026-12-30" }, "2026-12-31")).toEqual({ status: "pending", overdue: true, label: "Atrasada" });
    expect(expenseStatus({ status: "pending", dateMaturity: "2026-12-31" }, "2026-12-31").label).toBe("Pendente");
    expect(expenseStatus({ status: "paid", dateMaturity: "2026-12-30" }, "2026-12-31").label).toBe("Paga");
    expect(expenseStatus({ status: "canceled", dateMaturity: "2026-12-30" }, "2026-12-31").label).toBe("Cancelada");
  });

  it("volta ao formulário e filtra por descrição ou tipo", () => {
    expect(expenseToForm(expense)).toMatchObject({ expenseTypeId: "2", totalAmount: "1500,5", dateMaturity: "2026-06-05" });
    expect(filterExpenses([expense], types, "junho")).toHaveLength(1);
    expect(filterExpenses([expense], types, "aluguel")).toHaveLength(1);
    expect(filterExpenses([expense], types, "luz")).toHaveLength(0);
  });
});

describe("expenseStats", () => {
  it("agrupa atrasadas, a vencer, pendentes e pagas do mês", () => {
    const base: Expense = { id: 1, type: "fixed", status: "pending", description: null, dateMaturity: "2026-12-20", totalAmount: 100, datePayment: null, amountPaid: null, expenseTypeId: 1 };
    const expenses: Expense[] = [
      { ...base, id: 1, dateMaturity: "2026-12-01" },
      { ...base, id: 2, dateMaturity: "2026-12-15" },
      { ...base, id: 3, dateMaturity: "2027-02-01" },
      { ...base, id: 4, status: "paid", dateMaturity: "2026-12-05" },
      { ...base, id: 5, status: "paid", dateMaturity: "2026-11-05" },
      { ...base, id: 6, status: "canceled" },
      { ...base, id: 7, status: "paid", dateMaturity: "2026-11-30", datePayment: "2026-12-02", amountPaid: 110 },
    ];

    expect(expenseStats(expenses, "2026-12-10")).toEqual({ overdueCount: 1, overdueAmount: 100, dueSoonCount: 1, pendingCount: 3, toPayAmount: 300, paidMonthCount: 2, paidMonthAmount: 210 });
  });
});
