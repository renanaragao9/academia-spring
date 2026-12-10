import { EXPENSE_KINDS, EXPENSE_STATUSES, type Expense, type ExpenseFormValues, type Option } from "@/features/expense/types/expenseTypes";
import { toDecimalInput } from "@/lib/numbers";

export function optionName(options: readonly Option[], id: number): string {
  return options.find((option) => option.id === id)?.name ?? "-";
}

export function kindLabel(value: string): string {
  return EXPENSE_KINDS.find((kind) => kind.value === value)?.label ?? value;
}

export function statusLabel(value: string): string {
  return EXPENSE_STATUSES.find((status) => status.value === value)?.label ?? value;
}

export function formatIsoDate(value: string): string {
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

export function expenseToForm(expense: Expense): ExpenseFormValues {
  return {
    type: expense.type,
    status: expense.status,
    description: expense.description ?? "",
    dateMaturity: expense.dateMaturity,
    totalAmount: toDecimalInput(expense.totalAmount),
    expenseTypeId: String(expense.expenseTypeId),
  };
}

export function filterExpenses(expenses: readonly Expense[], expenseTypes: readonly Option[], search: string): Expense[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...expenses];

  return expenses.filter((expense) => (expense.description ?? "").toLowerCase().includes(term) || optionName(expenseTypes, expense.expenseTypeId).toLowerCase().includes(term));
}
