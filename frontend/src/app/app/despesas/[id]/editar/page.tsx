import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpenseEditor } from "@/features/expense/components/ExpenseEditor";
import { getExpenseTypeOptions } from "@/features/expense/server/expenseServer";
import type { Expense } from "@/features/expense/types/expenseTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar despesa" };

async function EditExpense({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "expenses.update") || !/^\d+$/.test(id)) redirect("/app/despesas");

  let expense: Expense;
  try {
    expense = await apiServer<Expense>(`expenses/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <ExpenseEditor expense={expense} expenseTypes={await getExpenseTypeOptions()} />
    </FreshOnVisit>
  );
}

export default function EditExpensePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditExpense params={params} />
    </Suspense>
  );
}
