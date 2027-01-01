import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageTitle } from "@/components/PageTitle";
import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpenseStatsCards } from "@/features/expense/components/ExpenseStatsCards";
import { ExpensesManager } from "@/features/expense/components/ExpensesManager";
import { getExpenseTypeOptions, getExpenses } from "@/features/expense/server/expenseServer";
import { expenseStats, filterExpenses, isExpenseStatFilter, matchesExpenseStat } from "@/features/expense/utils/expenseDisplay";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { brazilTodayIso } from "@/lib/dates";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Despesas" };

async function ExpensesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "expenses.view")) redirect("/app");

  const expenseTypes = await getExpenseTypeOptions();
  const allExpenses = await getExpenses({ search: "", expenseTypes });
  await connection();
  const today = brazilTodayIso(new Date());
  const filterParam = readParam(params.filtro);
  const active = isExpenseStatFilter(filterParam) ? filterParam : null;
  const expenses = filterExpenses(allExpenses, expenseTypes, search).filter((expense) => !active || matchesExpenseStat(expense, active, today));

  return (
    <>
      <ExpenseStatsCards stats={expenseStats(allExpenses, today)} active={active} search={search} />
      <ExpensesManager
        expenses={expenses}
        expenseTypes={expenseTypes}
        today={today}
        canCreate={can(permissions, "expenses.create")}
        canUpdate={can(permissions, "expenses.update")}
        canDelete={can(permissions, "expenses.delete")}
        search={<SearchForm action="/app/despesas" defaultValue={search} placeholder="Buscar por descrição ou tipo" hidden={active ? { filtro: active } : undefined} />}
      />
    </>
  );
}

export default function ExpensesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <PageTitle title="Despesas" description="Contas a pagar da academia." />

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <ExpensesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
