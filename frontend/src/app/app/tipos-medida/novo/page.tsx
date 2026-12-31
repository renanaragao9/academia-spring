import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { MeasurementTypeEditor } from "@/features/measurement-type/components/MeasurementTypeEditor";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Novo tipo de medida" };

async function NewMeasurementType() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "measurement-types.create")) redirect("/app/tipos-medida");

  return (
    <FreshOnVisit>
      <MeasurementTypeEditor measurementType={null} />
    </FreshOnVisit>
  );
}

export default function NewMeasurementTypePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewMeasurementType />
    </Suspense>
  );
}
