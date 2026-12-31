import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { AssessmentStatsCards } from "@/features/assessment/components/AssessmentStatsCards";
import { AssessmentsManager } from "@/features/assessment/components/AssessmentsManager";
import { getAssessmentDrafts, getAssessmentOptions, getAssessments } from "@/features/assessment/server/assessmentServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { assessmentStats, filterAssessments, isAssessmentStatFilter, matchesAssessmentStat } from "@/features/assessment/utils/assessmentDisplay";
import { can } from "@/lib/auth/permissions";
import { brazilTodayIso } from "@/lib/dates";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Avaliações" };

async function AssessmentsContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "assessments.view")) redirect("/app");

  const lookups = await getAssessmentOptions();
  const [allAssessments, drafts] = await Promise.all([getAssessments({ search: "", students: lookups.students }), getAssessmentDrafts()]);
  const today = brazilTodayIso(new Date());
  const filterParam = readParam(params.filtro);
  const active = isAssessmentStatFilter(filterParam) ? filterParam : null;
  const assessments = filterAssessments(allAssessments, lookups.students, search).filter((assessment) => !active || matchesAssessmentStat(assessment, active, today));

  return (
    <>
      <AssessmentStatsCards stats={assessmentStats(allAssessments, today)} active={active} search={search} />
      <AssessmentsManager
        assessments={assessments}
        drafts={drafts}
        lookups={lookups}
        canCreate={can(permissions, "assessments.create")}
        canUpdate={can(permissions, "assessments.update")}
        canDelete={can(permissions, "assessments.delete")}
        search={<SearchForm action="/app/avaliacoes" defaultValue={search} placeholder="Buscar por aluno ou nome" hidden={active ? { filtro: active } : undefined} />}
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
