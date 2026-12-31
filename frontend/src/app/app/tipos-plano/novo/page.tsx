import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { PlanTypeEditor } from "@/features/plan-type/components/PlanTypeEditor";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Novo plano" };

async function NewPlanType() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "plan-types.create")) redirect("/app/tipos-plano");

  return (
    <FreshOnVisit>
      <PlanTypeEditor planType={null} />
    </FreshOnVisit>
  );
}

export default function NewPlanTypePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewPlanType />
    </Suspense>
  );
}
