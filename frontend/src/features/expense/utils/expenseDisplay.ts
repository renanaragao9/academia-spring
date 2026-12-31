import { EXPENSE_KINDS, EXPENSE_STATUSES, type Expense, type ExpenseFormValues, type Option } from "@/features/expense/types/expenseTypes";
import { addDaysIso } from "@/lib/dates";
import { parseDecimal, toDecimalInput } from "@/lib/numbers";

export function optionName(options: readonly Option[], id: number): string {
  return options.find((option) => option.id === id)?.name ?? "-";
}

export function kindLabel(value: string): string {
  return EXPENSE_KINDS.find((kind) => kind.value === value)?.label ?? value;
}

export function expenseStatus(expense: Pick<Expense, "status" | "dateMaturity">, today: string): { status: string; overdue: boolean; label: string } {
  const overdue = expense.status === "pending" && expense.dateMaturity < today;
  const label = overdue ? "Atrasada" : (EXPENSE_STATUSES.find((status) => status.value === expense.status)?.label ?? expense.status);

  return { status: expense.status, overdue, label };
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
    datePayment: expense.datePayment ?? "",
    amountPaid: expense.amountPaid === null ? "" : toDecimalInput(expense.amountPaid),
    expenseTypeId: String(expense.expenseTypeId),
  };
}

export function withPaidAmount(previous: ExpenseFormValues, next: ExpenseFormValues): ExpenseFormValues {
  if (next.status !== "paid") return { ...next, datePayment: "", amountPaid: "" };

  const isAutomatic = !next.amountPaid.trim() || parseDecimal(next.amountPaid) === parseDecimal(previous.totalAmount);
  return isAutomatic ? { ...next, amountPaid: next.totalAmount } : next;
}

export function filterExpenses(expenses: readonly Expense[], expenseTypes: readonly Option[], search: string): Expense[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...expenses];

  return expenses.filter((expense) => (expense.description ?? "").toLowerCase().includes(term) || optionName(expenseTypes, expense.expenseTypeId).toLowerCase().includes(term));
}

export type ExpenseStatFilter = "atrasadas" | "vencendo" | "pendentes" | "pagas-mes";

export const isExpenseStatFilter = (value: string): value is ExpenseStatFilter => ["atrasadas", "vencendo", "pendentes", "pagas-mes"].includes(value);

export function matchesExpenseStat(expense: Expense, filter: ExpenseStatFilter, today: string): boolean {
  const open = expense.status === "pending";

  switch (filter) {
    case "atrasadas":
      return open && expense.dateMaturity < today;
    case "vencendo":
      return open && expense.dateMaturity >= today && expense.dateMaturity <= addDaysIso(today, 7);
    case "pendentes":
      return open;
    case "pagas-mes":
      return expense.status === "paid" && (expense.datePayment ?? expense.dateMaturity).startsWith(today.slice(0, 7));
  }
}

export interface ExpenseStats {
  overdueCount: number;
  overdueAmount: number;
  dueSoonCount: number;
  pendingCount: number;
  toPayAmount: number;
  paidMonthCount: number;
  paidMonthAmount: number;
}

export function expenseStats(expenses: readonly Expense[], today: string): ExpenseStats {
  const pick = (filter: ExpenseStatFilter) => expenses.filter((expense) => matchesExpenseStat(expense, filter, today));
  const total = (list: Expense[]) => list.reduce((sum, expense) => sum + expense.totalAmount, 0);

  return {
    overdueCount: pick("atrasadas").length,
    overdueAmount: total(pick("atrasadas")),
    dueSoonCount: pick("vencendo").length,
    pendingCount: pick("pendentes").length,
    toPayAmount: total(pick("pendentes")),
    paidMonthCount: pick("pagas-mes").length,
    paidMonthAmount: pick("pagas-mes").reduce((sum, expense) => sum + (expense.amountPaid ?? expense.totalAmount), 0),
  };
}
