import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { TrainingSheetEditor } from "@/features/training-sheet/components/TrainingSheetEditor";
import { getTrainingSheetOptions } from "@/features/training-sheet/server/trainingSheetServer";
import type { FullTrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Editar ficha de treino" };

async function EditSheet({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<RawSearchParams> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "training-sheets.update") || !/^\d+$/.test(id)) redirect("/app/fichas");

  let full: FullTrainingSheet;
  try {
    full = await apiServer<FullTrainingSheet>(`training-sheets/${id}/full`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const back = readParam((await searchParams).voltar);

  return (
    <FreshOnVisit>
      <TrainingSheetEditor canSaveTemplate={can(permissions, "training-sheets.create")} canDeleteTemplate={can(permissions, "training-sheets.delete")} full={full} options={await getTrainingSheetOptions()} backHref={back.startsWith("/app/") ? back : "/app/fichas"} />
    </FreshOnVisit>
  );
}

export default function EditTrainingSheetPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<RawSearchParams> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditSheet params={params} searchParams={searchParams} />
    </Suspense>
  );
}
