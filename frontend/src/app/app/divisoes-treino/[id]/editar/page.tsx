import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { TrainingDivisionEditor } from "@/features/training-division/components/TrainingDivisionEditor";
import type { TrainingDivision } from "@/features/training-division/types/trainingDivisionTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar divisão de treino" };

async function EditTrainingDivision({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "training-divisions.update") || !/^\d+$/.test(id)) redirect("/app/divisoes-treino");

  let division: TrainingDivision;
  try {
    division = await apiServer<TrainingDivision>(`training-divisions/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <TrainingDivisionEditor division={division} />
    </FreshOnVisit>
  );
}

export default function EditTrainingDivisionPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditTrainingDivision params={params} />
    </Suspense>
  );
}
