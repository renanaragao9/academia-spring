import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { MuscleGroupEditor } from "@/features/muscle-group/components/MuscleGroupEditor";
import type { MuscleGroup } from "@/features/muscle-group/types/muscleGroupTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar grupo muscular" };

async function EditMuscleGroup({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "muscle-groups.update") || !/^\d+$/.test(id)) redirect("/app/grupos-musculares");

  let muscleGroup: MuscleGroup;
  try {
    muscleGroup = await apiServer<MuscleGroup>(`muscle-groups/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <MuscleGroupEditor muscleGroup={muscleGroup} />
    </FreshOnVisit>
  );
}

export default function EditMuscleGroupPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditMuscleGroup params={params} />
    </Suspense>
  );
}
