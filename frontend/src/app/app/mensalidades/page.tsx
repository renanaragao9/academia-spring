import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { MonthlyFeeStatsCards } from "@/features/monthly-fee/components/MonthlyFeeStatsCards";
import { MonthlyFeesManager } from "@/features/monthly-fee/components/MonthlyFeesManager";
import { getMonthlyFeeOptions, getMonthlyFees } from "@/features/monthly-fee/server/monthlyFeeServer";
import { filterMonthlyFees, isFeeStatFilter, matchesFeeStat, monthlyFeeStats } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { brazilTodayIso } from "@/lib/dates";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Mensalidades" };

async function MonthlyFeesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "monthly-fees.view")) redirect("/app");

  const lookups = await getMonthlyFeeOptions();
  const allFees = await getMonthlyFees({ search: "", students: lookups.students });
  const today = brazilTodayIso(new Date());
  const filterParam = readParam(params.filtro);
  const active = isFeeStatFilter(filterParam) ? filterParam : null;
  const fees = filterMonthlyFees(allFees, lookups.students, search).filter((fee) => !active || matchesFeeStat(fee, active, today));
  const stats = monthlyFeeStats(allFees, today);

  return (
    <>
      <MonthlyFeeStatsCards stats={stats} active={active} search={search} />
      <MonthlyFeesManager
        fees={fees}
        lookups={lookups}
        canCreate={can(permissions, "monthly-fees.create")}
        canUpdate={can(permissions, "monthly-fees.update")}
        canDelete={can(permissions, "monthly-fees.delete")}
        search={<SearchForm action="/app/mensalidades" defaultValue={search} placeholder="Buscar por aluno" hidden={active ? { filtro: active } : undefined} />}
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
