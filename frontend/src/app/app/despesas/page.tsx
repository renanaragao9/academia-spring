import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpensesManager } from "@/features/expense/components/ExpensesManager";
import { getExpenseTypeOptions, getExpenses } from "@/features/expense/server/expenseServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Despesas" };

async function ExpensesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "expenses.view")) redirect("/app");

  const expenseTypes = await getExpenseTypeOptions();
  const expenses = await getExpenses({ search, expenseTypes });

  return (
    <>
      <ExpensesManager
        expenses={expenses}
        expenseTypes={expenseTypes}
        canCreate={can(permissions, "expenses.create")}
        canUpdate={can(permissions, "expenses.update")}
        canDelete={can(permissions, "expenses.delete")}
        search={<SearchForm action="/app/despesas" defaultValue={search} placeholder="Buscar por descrição ou tipo" />}
      />
    </>
  );
}

export default function ExpensesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Despesas</h1>
        <p className="text-muted-foreground">Contas a pagar da academia.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <ExpensesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
