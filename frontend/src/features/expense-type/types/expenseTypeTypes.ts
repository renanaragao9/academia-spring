export interface ExpenseType {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface ExpenseTypeFormValues {
  name: string;
  description: string;
  isActive: boolean;
}

export const EMPTY_EXPENSE_TYPE_FORM: ExpenseTypeFormValues = { name: "", description: "", isActive: true };

export interface ExpenseTypePayload {
  name: string;
  description: string | null;
  isActive: boolean;
}
