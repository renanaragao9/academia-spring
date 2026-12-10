import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { TrainingSheetsManager } from "@/features/training-sheet/components/TrainingSheetsManager";
import { getTrainingSheetOptions, getTrainingSheets } from "@/features/training-sheet/server/trainingSheetServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Fichas de treino" };

async function TrainingSheetsContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "training-sheets.view")) redirect("/app");

  const lookups = await getTrainingSheetOptions();
  const sheets = await getTrainingSheets({ search, students: lookups.students });

  return (
    <>
      <TrainingSheetsManager
        sheets={sheets}
        lookups={lookups}
        canCreate={can(permissions, "training-sheets.create")}
        canUpdate={can(permissions, "training-sheets.update")}
        canDelete={can(permissions, "training-sheets.delete")}
        search={<SearchForm action="/app/fichas" defaultValue={search} placeholder="Buscar por aluno ou ficha" />}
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
