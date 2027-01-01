export interface Expense {
  id: number;
  type: string;
  status: string;
  description: string | null;
  dateMaturity: string;
  totalAmount: number;
  datePayment: string | null;
  amountPaid: number | null;
  expenseTypeId: number;
}

export interface Option {
  id: number;
  name: string;
  isActive?: boolean;
}

export interface ExpenseFormValues {
  type: string;
  status: string;
  description: string;
  dateMaturity: string;
  totalAmount: string;
  datePayment: string;
  amountPaid: string;
  expenseTypeId: string;
}

export const EMPTY_EXPENSE_FORM: ExpenseFormValues = { type: "fixed", status: "pending", description: "", dateMaturity: "", totalAmount: "", datePayment: "", amountPaid: "", expenseTypeId: "" };

export interface ExpensePayload {
  type: string;
  status: string;
  description: string | null;
  dateMaturity: string;
  totalAmount: number;
  datePayment: string | null;
  amountPaid: number | null;
  expenseTypeId: number;
}

export const EXPENSE_KINDS = [
  { value: "fixed", label: "Fixa" },
  { value: "variable", label: "Variável" },
] as const;

export const EXPENSE_STATUSES = [
  { value: "pending", label: "Pendente" },
  { value: "paid", label: "Paga" },
  { value: "canceled", label: "Cancelada" },
] as const;
