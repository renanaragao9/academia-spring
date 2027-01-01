import { redirect } from "next/navigation";
import { Suspense } from "react";

import { PageTitle } from "@/components/PageTitle";
import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { RolesManager } from "@/features/role/components/RolesManager";
import { getRoles } from "@/features/role/server/roleServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Perfis" };

async function RolesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions: granted } = await getPanelContext();

  if (!can(granted, "roles.view")) redirect("/app");

  const roles = await getRoles({ search });

  return (
    <>
      <RolesManager
        roles={roles}
        canCreate={can(granted, "roles.create")}
        canUpdate={can(granted, "roles.update")}
        canDelete={can(granted, "roles.delete")}
        search={<SearchForm action="/app/perfis" defaultValue={search} placeholder="Buscar por nome ou descrição" />}
      />
    </>
  );
}

export default function RolesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <PageTitle title="Perfis" description="Perfis e permissões de acesso." />

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <RolesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
