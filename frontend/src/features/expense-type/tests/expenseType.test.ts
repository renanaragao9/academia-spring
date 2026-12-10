import { describe, expect, it } from "vitest";

import { EMPTY_EXPENSE_TYPE_FORM, type ExpenseType } from "@/features/expense-type/types/expenseTypeTypes";
import { filterExpenseTypes } from "@/features/expense-type/utils/expenseTypeDisplay";
import { toExpenseTypePayload, validateExpenseType } from "@/features/expense-type/validators/expenseTypeValidators";

describe("validateExpenseType", () => {
  it("exige nome", () => {
    expect(validateExpenseType(EMPTY_EXPENSE_TYPE_FORM).name).toBeDefined();
    expect(validateExpenseType({ ...EMPTY_EXPENSE_TYPE_FORM, name: "A" })).toEqual({});
  });
});

describe("toExpenseTypePayload", () => {
  it("limpa campos", () => {
    expect(toExpenseTypePayload({ name: " A ", description: " ", isActive: false })).toEqual({ name: "A", description: null, isActive: false });
  });
});

describe("filterExpenseTypes", () => {
  it("busca por nome e descrição", () => {
    const list: ExpenseType[] = [
      { id: 1, name: "Aluguel", description: "Conta mensal", isActive: true },
      { id: 2, name: "Energia", description: null, isActive: true },
    ];
    expect(filterExpenseTypes(list, "mensal")).toHaveLength(1);
    expect(filterExpenseTypes(list, "e")).toHaveLength(2);
  });
});
