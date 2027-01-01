import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageTitle } from "@/components/PageTitle";
import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { MuscleGroupsManager } from "@/features/muscle-group/components/MuscleGroupsManager";
import { getMuscleGroups } from "@/features/muscle-group/server/muscleGroupServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Grupos musculares" };

async function MuscleGroupsContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "muscle-groups.view")) redirect("/app");

  const muscleGroups = await getMuscleGroups({ search });

  return (
    <>
      <MuscleGroupsManager
        muscleGroups={muscleGroups}
        canCreate={can(permissions, "muscle-groups.create")}
        canUpdate={can(permissions, "muscle-groups.update")}
        canDelete={can(permissions, "muscle-groups.delete")}
        search={<SearchForm action="/app/grupos-musculares" defaultValue={search} placeholder="Buscar por nome ou descrição" />}
      />
    </>
  );
}

export default function MuscleGroupsPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <PageTitle title="Grupos musculares" description="Grupos musculares usados nos exercícios." />

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <MuscleGroupsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
