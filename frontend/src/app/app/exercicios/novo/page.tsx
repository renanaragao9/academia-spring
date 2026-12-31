import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { ExerciseEditor } from "@/features/exercise/components/ExerciseEditor";
import { getEquipmentTypes, getMuscleGroups } from "@/features/exercise/server/exerciseServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Novo exercício" };

async function NewExercise() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "exercises.create")) redirect("/app/exercicios");

  const [muscleGroups, equipmentTypes] = await Promise.all([getMuscleGroups(), getEquipmentTypes()]);

  return (
    <FreshOnVisit>
      <ExerciseEditor exercise={null} muscleGroups={muscleGroups} equipmentTypes={equipmentTypes} />
    </FreshOnVisit>
  );
}

export default function NewExercisePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewExercise />
    </Suspense>
  );
}
