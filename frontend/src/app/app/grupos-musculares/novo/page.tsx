import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { MuscleGroupEditor } from "@/features/muscle-group/components/MuscleGroupEditor";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Novo grupo muscular" };

async function NewMuscleGroup() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "muscle-groups.create")) redirect("/app/grupos-musculares");

  return (
    <FreshOnVisit>
      <MuscleGroupEditor muscleGroup={null} />
    </FreshOnVisit>
  );
}

export default function NewMuscleGroupPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewMuscleGroup />
    </Suspense>
  );
}
