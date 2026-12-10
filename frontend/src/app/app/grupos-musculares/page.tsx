import { redirect } from "next/navigation";
import { Suspense } from "react";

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
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Grupos musculares</h1>
        <p className="text-muted-foreground">Grupos musculares usados nos exercícios.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <MuscleGroupsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
