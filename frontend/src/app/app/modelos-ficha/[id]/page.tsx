import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { TemplateEditor } from "@/features/training-sheet/components/TemplateEditor";
import { getTrainingSheetOptions, getTrainingSheetTemplates } from "@/features/training-sheet/server/trainingSheetServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar modelo de ficha" };

async function EditTemplate({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "training-sheets.update")) redirect("/app/modelos-ficha");

  const template = (await getTrainingSheetTemplates()).find((item) => String(item.id) === id);
  if (!template) notFound();

  return (
    <FreshOnVisit>
      <TemplateEditor key={template.id} template={template} options={await getTrainingSheetOptions()} />
    </FreshOnVisit>
  );
}

export default function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditTemplate params={params} />
    </Suspense>
  );
}
