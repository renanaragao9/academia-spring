import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Pagination } from "@/components/Pagination";
import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { RolesManager } from "@/features/role/components/RolesManager";
import { getPermissions, getRoles } from "@/features/role/server/roleServer";
import { can } from "@/lib/auth/permissions";
import { positiveInt, readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Perfis" };

async function RolesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const page = positiveInt(readParam(params.page)) ?? 1;
  const search = readParam(params.search).trim();
  const { permissions: granted } = await getPanelContext();

  if (!can(granted, "roles.view")) redirect("/app");

  const [roles, permissions] = await Promise.all([getRoles({ page, search }), getPermissions()]);

  const buildHref = (target: number) => {
    const query = new URLSearchParams({ page: String(target) });
    if (search) query.set("search", search);
    return `/app/perfis?${query.toString()}`;
  };

  return (
    <>
      <RolesManager
        roles={roles.data}
        permissions={permissions}
        canCreate={can(granted, "roles.create")}
        canUpdate={can(granted, "roles.update")}
        canDelete={can(granted, "roles.delete")}
        search={<SearchForm action="/app/perfis" defaultValue={search} placeholder="Buscar por nome ou descrição" />}
      />

      <Pagination meta={roles.meta} buildHref={buildHref} />
    </>
  );
}

export default function RolesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Perfis</h1>
        <p className="text-muted-foreground">Perfis e permissões de acesso.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <RolesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
