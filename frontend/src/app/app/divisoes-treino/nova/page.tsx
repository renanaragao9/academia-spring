import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { TrainingDivisionEditor } from "@/features/training-division/components/TrainingDivisionEditor";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Nova divisão de treino" };

async function NewTrainingDivision() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "training-divisions.create")) redirect("/app/divisoes-treino");

  return (
    <FreshOnVisit>
      <TrainingDivisionEditor division={null} />
    </FreshOnVisit>
  );
}

export default function NewTrainingDivisionPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewTrainingDivision />
    </Suspense>
  );
}
