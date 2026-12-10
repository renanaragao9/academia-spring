import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { UsersManager } from "@/features/user/components/UsersManager";
import { getRoleOptions, getUsers } from "@/features/user/server/userServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Usuários" };

async function UsersContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { user, permissions } = await getPanelContext();

  if (!can(permissions, "users.view")) redirect("/app");

  const [users, roles] = await Promise.all([getUsers({ search }), getRoleOptions()]);

  return (
    <>
      <UsersManager
        users={users}
        roles={roles}
        currentUserId={user.id}
        canCreate={can(permissions, "users.create")}
        canUpdate={can(permissions, "users.update")}
        canDelete={can(permissions, "users.delete")}
        search={<SearchForm action="/app/usuarios" defaultValue={search} placeholder="Buscar por nome ou e-mail" />}
      />
    </>
  );
}

export default function UsersPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Usuários</h1>
        <p className="text-muted-foreground">Equipe com acesso ao sistema.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <UsersContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
