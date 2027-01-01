import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageTitle } from "@/components/PageTitle";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { TemplatesManager } from "@/features/training-sheet/components/TemplatesManager";
import { getTrainingSheetTemplates } from "@/features/training-sheet/server/trainingSheetServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Modelos de ficha" };

async function TemplatesContent() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "training-sheets.view")) redirect("/app");

  return (
    <TemplatesManager
      templates={await getTrainingSheetTemplates()}
      canCreate={can(permissions, "training-sheets.create")}
      canUpdate={can(permissions, "training-sheets.update")}
      canDelete={can(permissions, "training-sheets.delete")}
    />
  );
}

export default function TemplatesPage() {
  return (
    <>
      <PageTitle title="Modelos de ficha" description="Treinos prontos para importar nas fichas dos alunos." />

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <TemplatesContent />
      </Suspense>
    </>
  );
}
