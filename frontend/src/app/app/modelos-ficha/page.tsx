import { redirect } from "next/navigation";
import { Suspense } from "react";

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
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Modelos de ficha</h1>
        <p className="text-muted-foreground">Treinos prontos para importar nas fichas dos alunos.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <TemplatesContent />
      </Suspense>
    </>
  );
}
