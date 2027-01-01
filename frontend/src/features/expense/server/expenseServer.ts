import "server-only";

import type { Expense, Option } from "@/features/expense/types/expenseTypes";
import { filterExpenses } from "@/features/expense/utils/expenseDisplay";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";

export async function getExpenseTypeOptions(): Promise<Option[]> {
  try {
    return (await apiServer<Option[]>("expense-types")).map(({ id, name, isActive }) => ({ id, name, isActive }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}

export async function getExpenses({ search, expenseTypes }: { search: string; expenseTypes: Option[] }): Promise<Expense[]> {
  const found = filterExpenses(await apiServer<Expense[]>("expenses"), expenseTypes, search);
  return found;
}
