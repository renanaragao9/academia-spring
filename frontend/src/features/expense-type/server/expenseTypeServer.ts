import "server-only";

import type { ExpenseType } from "@/features/expense-type/types/expenseTypeTypes";
import { filterExpenseTypes } from "@/features/expense-type/utils/expenseTypeDisplay";
import { apiServer } from "@/lib/api/server";

export async function getExpenseTypes({ search }: { search: string }): Promise<ExpenseType[]> {
  const found = filterExpenseTypes(await apiServer<ExpenseType[]>("expense-types"), search);
  return found;
}
