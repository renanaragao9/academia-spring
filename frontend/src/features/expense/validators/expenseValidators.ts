import type { ExpenseFormValues, ExpensePayload } from "@/features/expense/types/expenseTypes";
import { isIsoDate } from "@/lib/dates";
import { parseDecimal } from "@/lib/numbers";

export type ExpenseFormErrors = Partial<Record<keyof ExpenseFormValues, string>>;

export function validateExpense(values: ExpenseFormValues): ExpenseFormErrors {
  const errors: ExpenseFormErrors = {};

  if (!values.expenseTypeId) errors.expenseTypeId = "Escolha o tipo de despesa.";
  if (!isIsoDate(values.dateMaturity)) errors.dateMaturity = "Informe o vencimento.";

  const amount = parseDecimal(values.totalAmount);
  if (amount === null) errors.totalAmount = "Informe o valor.";
  else if (amount >= 100_000_000) errors.totalAmount = "Valor acima do permitido.";

  return errors;
}

export function toExpensePayload(values: ExpenseFormValues): ExpensePayload {
  return {
    type: values.type,
    status: values.status,
    description: values.description.trim() || null,
    dateMaturity: values.dateMaturity,
    totalAmount: parseDecimal(values.totalAmount) ?? 0,
    expenseTypeId: Number(values.expenseTypeId),
  };
}
