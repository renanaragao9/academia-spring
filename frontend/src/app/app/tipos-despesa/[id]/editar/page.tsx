import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpenseTypeEditor } from "@/features/expense-type/components/ExpenseTypeEditor";
import type { ExpenseType } from "@/features/expense-type/types/expenseTypeTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar tipo de despesa" };

async function EditExpenseType({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "expense-types.update") || !/^\d+$/.test(id)) redirect("/app/tipos-despesa");

  let expenseType: ExpenseType;
  try {
    expenseType = await apiServer<ExpenseType>(`expense-types/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <ExpenseTypeEditor expenseType={expenseType} />
    </FreshOnVisit>
  );
}

export default function EditExpenseTypePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditExpenseType params={params} />
    </Suspense>
  );
}
