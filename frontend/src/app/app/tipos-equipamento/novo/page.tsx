import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { EquipmentTypeEditor } from "@/features/equipment-type/components/EquipmentTypeEditor";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Novo tipo de equipamento" };

async function NewEquipmentType() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "equipment-types.create")) redirect("/app/tipos-equipamento");

  return (
    <FreshOnVisit>
      <EquipmentTypeEditor equipmentType={null} />
    </FreshOnVisit>
  );
}

export default function NewEquipmentTypePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewEquipmentType />
    </Suspense>
  );
}
