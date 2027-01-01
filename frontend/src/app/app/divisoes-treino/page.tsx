import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageTitle } from "@/components/PageTitle";
import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { TrainingDivisionsManager } from "@/features/training-division/components/TrainingDivisionsManager";
import { getTrainingDivisions } from "@/features/training-division/server/trainingDivisionServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Divisões de treino" };

async function TrainingDivisionsContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "training-divisions.view")) redirect("/app");

  const divisions = await getTrainingDivisions({ search });

  return (
    <>
      <TrainingDivisionsManager
        divisions={divisions}
        canCreate={can(permissions, "training-divisions.create")}
        canUpdate={can(permissions, "training-divisions.update")}
        canDelete={can(permissions, "training-divisions.delete")}
        search={<SearchForm action="/app/divisoes-treino" defaultValue={search} placeholder="Buscar por nome ou descrição" />}
      />
    </>
  );
}

export default function TrainingDivisionsPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <PageTitle title="Divisões de treino" description="Divisões como A, B e C das fichas." />

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <TrainingDivisionsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
