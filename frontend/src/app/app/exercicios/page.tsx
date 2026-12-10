import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Pagination } from "@/components/Pagination";
import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { ExercisesManager } from "@/features/exercise/components/ExercisesManager";
import { getEquipmentTypes, getExercises, getMuscleGroups } from "@/features/exercise/server/exerciseServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { positiveInt, readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Exercícios" };

async function ExercisesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const page = positiveInt(readParam(params.page)) ?? 1;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "exercises.view")) redirect("/app");

  const [muscleGroups, equipmentTypes] = await Promise.all([getMuscleGroups(), getEquipmentTypes()]);
  const exercises = await getExercises({ page, search, muscleGroups });

  const buildHref = (target: number) => {
    const query = new URLSearchParams({ page: String(target) });
    if (search) query.set("search", search);
    return `/app/exercicios?${query.toString()}`;
  };

  return (
    <>
      <ExercisesManager
        exercises={exercises.data}
        muscleGroups={muscleGroups}
        equipmentTypes={equipmentTypes}
        canCreate={can(permissions, "exercises.create")}
        canUpdate={can(permissions, "exercises.update")}
        canDelete={can(permissions, "exercises.delete")}
        search={<SearchForm action="/app/exercicios" defaultValue={search} placeholder="Buscar por nome ou grupo muscular" />}
      />

      <Pagination meta={exercises.meta} buildHref={buildHref} />
    </>
  );
}

export default function ExercisesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Exercícios</h1>
        <p className="text-muted-foreground">Biblioteca de exercícios para as fichas de treino.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <ExercisesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
