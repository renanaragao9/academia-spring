import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageTitle } from "@/components/PageTitle";
import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { ExercisesManager } from "@/features/exercise/components/ExercisesManager";
import { getEquipmentTypes, getExercises, getMuscleGroups } from "@/features/exercise/server/exerciseServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { canImportCatalog } from "@/features/exercise/utils/canImportCatalog";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Exercícios" };

async function ExercisesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "exercises.view")) redirect("/app");

  const [muscleGroups, equipmentTypes] = await Promise.all([getMuscleGroups(), getEquipmentTypes()]);
  const exercises = await getExercises({ search, muscleGroups });

  return (
    <>
      <ExercisesManager
        exercises={exercises}
        muscleGroups={muscleGroups}
        equipmentTypes={equipmentTypes}
        canCreate={can(permissions, "exercises.create")}
        canUpdate={can(permissions, "exercises.update")}
        canDelete={can(permissions, "exercises.delete")}
        canImport={canImportCatalog(permissions)}
        suggestImport={params.importar === "1"}
        search={<SearchForm action="/app/exercicios" defaultValue={search} placeholder="Buscar por nome ou grupo muscular" />}
      />
    </>
  );
}

export default function ExercisesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <PageTitle title="Exercícios" description="Biblioteca de exercícios para as fichas de treino." />

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <ExercisesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
