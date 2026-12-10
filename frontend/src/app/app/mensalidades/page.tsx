import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { MonthlyFeesManager } from "@/features/monthly-fee/components/MonthlyFeesManager";
import { getMonthlyFeeOptions, getMonthlyFees } from "@/features/monthly-fee/server/monthlyFeeServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Mensalidades" };

async function MonthlyFeesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "monthly-fees.view")) redirect("/app");

  const lookups = await getMonthlyFeeOptions();
  const fees = await getMonthlyFees({ search, students: lookups.students });

  return (
    <>
      <MonthlyFeesManager
        fees={fees}
        lookups={lookups}
        canCreate={can(permissions, "monthly-fees.create")}
        canUpdate={can(permissions, "monthly-fees.update")}
        canDelete={can(permissions, "monthly-fees.delete")}
        search={<SearchForm action="/app/mensalidades" defaultValue={search} placeholder="Buscar por aluno" />}
      />
    </>
  );
}

export default function MonthlyFeesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Mensalidades</h1>
        <p className="text-muted-foreground">Mensalidades cobradas dos alunos.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <MonthlyFeesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
