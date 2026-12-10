import type { ExpenseType, ExpenseTypePayload } from "@/features/expense-type/types/expenseTypeTypes";
import { api } from "@/lib/api/client";

export const expenseTypeService = {
  store: (payload: ExpenseTypePayload) => api<ExpenseType>("expense-types", { method: "POST", json: payload }),
  update: (id: number, payload: ExpenseTypePayload) => api<ExpenseType>(`expense-types/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`expense-types/${id}`, { method: "DELETE" }),
};
