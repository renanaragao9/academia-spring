import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { UserEditor } from "@/features/user/components/UserEditor";
import { getRoleOptions } from "@/features/user/server/userServer";
import type { UserRecord } from "@/features/user/types/userTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar usuário" };

async function EditUser({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "users.update") || !/^\d+$/.test(id)) redirect("/app/usuarios");

  let user: UserRecord;
  try {
    user = await apiServer<UserRecord>(`users/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <UserEditor user={user} roles={await getRoleOptions()} />
    </FreshOnVisit>
  );
}

export default function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditUser params={params} />
    </Suspense>
  );
}
