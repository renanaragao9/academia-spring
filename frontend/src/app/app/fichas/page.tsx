import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { SheetStatsCards } from "@/features/training-sheet/components/SheetStatsCards";
import { TrainingSheetsManager } from "@/features/training-sheet/components/TrainingSheetsManager";
import { getTrainingSheetDrafts, getTrainingSheetOptions, getTrainingSheets } from "@/features/training-sheet/server/trainingSheetServer";
import { filterTrainingSheets, isSheetStatFilter, matchesSheetStat, sheetStats } from "@/features/training-sheet/utils/trainingSheetDisplay";
import { can } from "@/lib/auth/permissions";
import { brazilTodayIso } from "@/lib/dates";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Fichas de treino" };

async function TrainingSheetsContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "training-sheets.view")) redirect("/app");

  const lookups = await getTrainingSheetOptions();
  const [allSheets, drafts] = await Promise.all([getTrainingSheets({ search: "", students: lookups.students }), getTrainingSheetDrafts()]);

  const today = brazilTodayIso(new Date());
  const filterParam = readParam(params.filtro);
  const active = isSheetStatFilter(filterParam) ? filterParam : null;
  const sheets = filterTrainingSheets(allSheets, lookups.students, search).filter((sheet) => !active || matchesSheetStat(sheet, active, today));

  return (
    <>
      <SheetStatsCards stats={sheetStats(allSheets, today)} active={active} search={search} />
      <TrainingSheetsManager
        sheets={sheets}
        drafts={drafts}
        lookups={lookups}
        canCreate={can(permissions, "training-sheets.create")}
        canUpdate={can(permissions, "training-sheets.update")}
        canDelete={can(permissions, "training-sheets.delete")}
        search={<SearchForm action="/app/fichas" defaultValue={search} placeholder="Buscar por aluno ou ficha" hidden={active ? { filtro: active } : undefined} />}
      />
    </>
  );
}

export default function TrainingSheetsPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Fichas de treino</h1>
        <p className="text-muted-foreground">Fichas de treino dos alunos.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <TrainingSheetsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
