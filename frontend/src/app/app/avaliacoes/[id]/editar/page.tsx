import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { AssessmentEditor } from "@/features/assessment/components/AssessmentEditor";
import { getAssessmentOptions } from "@/features/assessment/server/assessmentServer";
import type { FullAssessment } from "@/features/assessment/types/assessmentTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Editar avaliação" };

async function EditAssessment({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<RawSearchParams> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "assessments.update") || !/^\d+$/.test(id)) redirect("/app/avaliacoes");

  let full: FullAssessment;
  try {
    full = await apiServer<FullAssessment>(`assessments/${id}/full`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const back = readParam((await searchParams).voltar);

  return (
    <FreshOnVisit>
      <AssessmentEditor full={full} options={await getAssessmentOptions()} backHref={back.startsWith("/app/") ? back : "/app/avaliacoes"} />
    </FreshOnVisit>
  );
}

export default function EditAssessmentPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<RawSearchParams> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditAssessment params={params} searchParams={searchParams} />
    </Suspense>
  );
}
