import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { AssessmentsManager } from "@/features/assessment/components/AssessmentsManager";
import { getAssessmentOptions, getAssessments } from "@/features/assessment/server/assessmentServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Avaliações" };

async function AssessmentsContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "assessments.view")) redirect("/app");

  const lookups = await getAssessmentOptions();
  const assessments = await getAssessments({ search, students: lookups.students });

  return (
    <>
      <AssessmentsManager
        assessments={assessments}
        lookups={lookups}
        canCreate={can(permissions, "assessments.create")}
        canUpdate={can(permissions, "assessments.update")}
        canDelete={can(permissions, "assessments.delete")}
        search={<SearchForm action="/app/avaliacoes" defaultValue={search} placeholder="Buscar por aluno ou nome" />}
      />
    </>
  );
}

export default function AssessmentsPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Avaliações</h1>
        <p className="text-muted-foreground">Avaliações físicas e medidas dos alunos.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <AssessmentsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
