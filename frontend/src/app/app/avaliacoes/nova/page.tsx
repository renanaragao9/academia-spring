import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { AssessmentEditor } from "@/features/assessment/components/AssessmentEditor";
import { getAssessmentDrafts, getAssessmentOptions } from "@/features/assessment/server/assessmentServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Nova avaliação" };

async function NewAssessment({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "assessments.create")) redirect("/app/avaliacoes");

  const student = readParam(params.aluno);
  const studentId = /^\d+$/.test(student) ? Number(student) : undefined;

  const draftParam = readParam(params.rascunho);
  const draft = /^\d+$/.test(draftParam) ? (await getAssessmentDrafts()).find((item) => item.id === Number(draftParam)) : undefined;

  return (
    <FreshOnVisit>
      <AssessmentEditor full={null} options={await getAssessmentOptions()} defaultStudentId={studentId} draft={draft} backHref={studentId ? `/app/alunos/${studentId}` : "/app/avaliacoes"} />
    </FreshOnVisit>
  );
}

export default function NewAssessmentPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewAssessment searchParams={searchParams} />
    </Suspense>
  );
}
