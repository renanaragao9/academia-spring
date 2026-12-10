import type { Expense, ExpensePayload } from "@/features/expense/types/expenseTypes";
import { api } from "@/lib/api/client";

export const expenseService = {
  store: (payload: ExpensePayload) => api<Expense>("expenses", { method: "POST", json: payload }),
  update: (id: number, payload: ExpensePayload) => api<Expense>(`expenses/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`expenses/${id}`, { method: "DELETE" }),
};
