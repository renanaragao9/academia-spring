import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ExpenseTypesManager } from "@/features/expense-type/components/ExpenseTypesManager";
import { getExpenseTypes } from "@/features/expense-type/server/expenseTypeServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Tipos de despesa" };

async function ExpenseTypesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "expense-types.view")) redirect("/app");

  const expenseTypes = await getExpenseTypes({ search });

  return (
    <>
      <ExpenseTypesManager
        expenseTypes={expenseTypes}
        canCreate={can(permissions, "expense-types.create")}
        canUpdate={can(permissions, "expense-types.update")}
        canDelete={can(permissions, "expense-types.delete")}
        search={<SearchForm action="/app/tipos-despesa" defaultValue={search} placeholder="Buscar por nome ou descrição" />}
      />
    </>
  );
}

export default function ExpenseTypesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Tipos de despesa</h1>
        <p className="text-muted-foreground">Categorias usadas nas despesas.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <ExpenseTypesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
