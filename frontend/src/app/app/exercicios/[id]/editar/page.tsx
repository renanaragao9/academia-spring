import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { ExerciseEditor } from "@/features/exercise/components/ExerciseEditor";
import { getEquipmentTypes, getMuscleGroups } from "@/features/exercise/server/exerciseServer";
import type { Exercise } from "@/features/exercise/types/exerciseTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar exercício" };

async function EditExercise({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "exercises.update") || !/^\d+$/.test(id)) redirect("/app/exercicios");

  let exercise: Exercise;
  try {
    exercise = await apiServer<Exercise>(`exercises/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const [muscleGroups, equipmentTypes] = await Promise.all([getMuscleGroups(), getEquipmentTypes()]);

  return (
    <FreshOnVisit>
      <ExerciseEditor exercise={exercise} muscleGroups={muscleGroups} equipmentTypes={equipmentTypes} />
    </FreshOnVisit>
  );
}

export default function EditExercisePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditExercise params={params} />
    </Suspense>
  );
}
