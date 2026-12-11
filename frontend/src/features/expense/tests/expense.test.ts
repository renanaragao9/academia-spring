import { describe, expect, it } from "vitest";

import { EMPTY_EXPENSE_FORM, type Expense } from "@/features/expense/types/expenseTypes";
import { expenseStats, expenseToForm, filterExpenses, formatIsoDate, optionName, statusLabel } from "@/features/expense/utils/expenseDisplay";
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
      type: "fixed", status: "pending", description: "Aluguel", dateMaturity: "2026-12-31", totalAmount: 1500.5, expenseTypeId: 1,
    });
  });
});

describe("expenseDisplay", () => {
  const expense: Expense = { id: 1, type: "fixed", status: "paid", description: "Aluguel de junho", dateMaturity: "2026-06-05", totalAmount: 1500.5, expenseTypeId: 2 };
  const types = [{ id: 2, name: "Aluguel" }];

  it("formata data, situação e nomes", () => {
    expect(formatIsoDate("2026-06-05")).toBe("05/06/2026");
    expect(statusLabel("paid")).toBe("Paga");
    expect(optionName(types, 9)).toBe("-");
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
    const base: Expense = { id: 1, type: "fixed", status: "pending", description: null, dateMaturity: "2026-12-20", totalAmount: 100, expenseTypeId: 1 };
    const expenses: Expense[] = [
      { ...base, id: 1, dateMaturity: "2026-12-01" },
      { ...base, id: 2, dateMaturity: "2026-12-15" },
      { ...base, id: 3, dateMaturity: "2027-02-01" },
      { ...base, id: 4, status: "paid", dateMaturity: "2026-12-05" },
      { ...base, id: 5, status: "paid", dateMaturity: "2026-11-05" },
      { ...base, id: 6, status: "canceled" },
    ];

    expect(expenseStats(expenses, "2026-12-10")).toEqual({ overdueCount: 1, overdueAmount: 100, dueSoonCount: 1, pendingCount: 3, toPayAmount: 300, paidMonthCount: 1, paidMonthAmount: 100 });
  });
});
