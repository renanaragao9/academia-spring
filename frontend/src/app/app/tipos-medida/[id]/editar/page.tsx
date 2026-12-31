import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { MeasurementTypeEditor } from "@/features/measurement-type/components/MeasurementTypeEditor";
import type { MeasurementType } from "@/features/measurement-type/types/measurementTypeTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar tipo de medida" };

async function EditMeasurementType({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "measurement-types.update") || !/^\d+$/.test(id)) redirect("/app/tipos-medida");

  let measurementType: MeasurementType;
  try {
    measurementType = await apiServer<MeasurementType>(`measurement-types/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <MeasurementTypeEditor measurementType={measurementType} />
    </FreshOnVisit>
  );
}

export default function EditMeasurementTypePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditMeasurementType params={params} />
    </Suspense>
  );
}
