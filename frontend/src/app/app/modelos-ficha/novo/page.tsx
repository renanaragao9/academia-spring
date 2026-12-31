import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { TemplateEditor } from "@/features/training-sheet/components/TemplateEditor";
import { getTrainingSheetOptions } from "@/features/training-sheet/server/trainingSheetServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Novo modelo de ficha" };

async function NewTemplate() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "training-sheets.create")) redirect("/app/modelos-ficha");

  return (
    <FreshOnVisit>
      <TemplateEditor template={null} options={await getTrainingSheetOptions()} />
    </FreshOnVisit>
  );
}

export default function NewTemplatePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewTemplate />
    </Suspense>
  );
}
