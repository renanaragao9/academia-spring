import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { PlanTypeEditor } from "@/features/plan-type/components/PlanTypeEditor";
import type { PlanType } from "@/features/plan-type/types/planTypeTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar plano" };

async function EditPlanType({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "plan-types.update") || !/^\d+$/.test(id)) redirect("/app/tipos-plano");

  let planType: PlanType;
  try {
    planType = await apiServer<PlanType>(`plan-types/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <PlanTypeEditor planType={planType} />
    </FreshOnVisit>
  );
}

export default function EditPlanTypePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditPlanType params={params} />
    </Suspense>
  );
}
