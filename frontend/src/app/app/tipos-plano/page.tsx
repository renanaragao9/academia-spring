import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageTitle } from "@/components/PageTitle";
import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { PlanTypesManager } from "@/features/plan-type/components/PlanTypesManager";
import { getPlanTypes } from "@/features/plan-type/server/planTypeServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Tipos de plano" };

async function PlanTypesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "plan-types.view")) redirect("/app");

  const planTypes = await getPlanTypes({ search });

  return (
    <>
      <PlanTypesManager
        planTypes={planTypes}
        canCreate={can(permissions, "plan-types.create")}
        canUpdate={can(permissions, "plan-types.update")}
        canDelete={can(permissions, "plan-types.delete")}
        search={<SearchForm action="/app/tipos-plano" defaultValue={search} placeholder="Buscar por nome ou descrição" />}
      />
    </>
  );
}

export default function PlanTypesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <PageTitle title="Tipos de plano" description="Planos oferecidos aos alunos." />

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <PlanTypesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
