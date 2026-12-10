import type { ExpenseType, ExpenseTypeFormValues } from "@/features/expense-type/types/expenseTypeTypes";

export function expenseTypeToForm(expenseType: ExpenseType): ExpenseTypeFormValues {
  return { name: expenseType.name, description: expenseType.description ?? "", isActive: expenseType.isActive };
}

export function filterExpenseTypes(expenseTypes: readonly ExpenseType[], search: string): ExpenseType[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...expenseTypes];

  return expenseTypes.filter((expenseType) => expenseType.name.toLowerCase().includes(term) || (expenseType.description ?? "").toLowerCase().includes(term));
}
