import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { EquipmentTypeEditor } from "@/features/equipment-type/components/EquipmentTypeEditor";
import type { EquipmentType } from "@/features/equipment-type/types/equipmentTypeTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar tipo de equipamento" };

async function EditEquipmentType({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "equipment-types.update") || !/^\d+$/.test(id)) redirect("/app/tipos-equipamento");

  let equipmentType: EquipmentType;
  try {
    equipmentType = await apiServer<EquipmentType>(`equipment-types/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <EquipmentTypeEditor equipmentType={equipmentType} />
    </FreshOnVisit>
  );
}

export default function EditEquipmentTypePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditEquipmentType params={params} />
    </Suspense>
  );
}
