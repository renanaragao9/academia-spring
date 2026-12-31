import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpenseTypeEditor } from "@/features/expense-type/components/ExpenseTypeEditor";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Novo tipo de despesa" };

async function NewExpenseType() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "expense-types.create")) redirect("/app/tipos-despesa");

  return (
    <FreshOnVisit>
      <ExpenseTypeEditor expenseType={null} />
    </FreshOnVisit>
  );
}

export default function NewExpenseTypePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewExpenseType />
    </Suspense>
  );
}
