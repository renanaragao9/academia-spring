import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpenseEditor } from "@/features/expense/components/ExpenseEditor";
import { getExpenseTypeOptions } from "@/features/expense/server/expenseServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Nova despesa" };

async function NewExpense() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "expenses.create")) redirect("/app/despesas");

  return (
    <FreshOnVisit>
      <ExpenseEditor expense={null} expenseTypes={await getExpenseTypeOptions()} />
    </FreshOnVisit>
  );
}

export default function NewExpensePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewExpense />
    </Suspense>
  );
}
