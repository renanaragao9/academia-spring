import type { ExpenseTypeFormValues, ExpenseTypePayload } from "@/features/expense-type/types/expenseTypeTypes";

export type ExpenseTypeFormErrors = Partial<Record<keyof ExpenseTypeFormValues, string>>;

export function validateExpenseType(values: ExpenseTypeFormValues): ExpenseTypeFormErrors {
  const errors: ExpenseTypeFormErrors = {};
  const name = values.name.trim();

  if (name.length < 1) errors.name = "Informe o nome do tipo.";
  else if (name.length > 255) errors.name = "O nome pode ter até 255 caracteres.";

  return errors;
}

export function toExpenseTypePayload(values: ExpenseTypeFormValues): ExpenseTypePayload {
  return { name: values.name.trim(), description: values.description.trim() || null, isActive: values.isActive };
}
