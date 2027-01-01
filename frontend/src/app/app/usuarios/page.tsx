import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageTitle } from "@/components/PageTitle";
import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { UserStatsCards } from "@/features/user/components/UserStatsCards";
import { UsersManager } from "@/features/user/components/UsersManager";
import { getRoleOptions, getUsers } from "@/features/user/server/userServer";
import { filterUsers, isUserStatFilter, matchesUserStat, userStats } from "@/features/user/utils/userDisplay";
import { can } from "@/lib/auth/permissions";
import { brazilTodayIso } from "@/lib/dates";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Usuários" };

async function UsersContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { user, permissions } = await getPanelContext();

  if (!can(permissions, "users.view")) redirect("/app");

  const [allUsers, roles] = await Promise.all([getUsers({ search: "" }), getRoleOptions()]);
  await connection();
  const today = brazilTodayIso(new Date());
  const filterParam = readParam(params.filtro);
  const active = isUserStatFilter(filterParam) ? filterParam : null;
  const users = filterUsers(allUsers, search).filter((user) => !active || matchesUserStat(user, active, today));

  return (
    <>
      <UserStatsCards stats={userStats(allUsers, today)} active={active} search={search} />
      <UsersManager
        users={users}
        roles={roles}
        currentUserId={user.id}
        canCreate={can(permissions, "users.create")}
        canUpdate={can(permissions, "users.update")}
        canDelete={can(permissions, "users.delete")}
        search={<SearchForm action="/app/usuarios" defaultValue={search} placeholder="Buscar por nome ou e-mail" hidden={active ? { filtro: active } : undefined} />}
      />
    </>
  );
}

export default function UsersPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <PageTitle title="Usuários" description="Equipe com acesso ao sistema." />

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <UsersContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
