import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { RoleEditor } from "@/features/role/components/RoleEditor";
import { getPermissions } from "@/features/role/server/roleServer";
import type { Role } from "@/features/role/types/roleTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar perfil" };

async function EditRole({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "roles.update") || !/^\d+$/.test(id)) redirect("/app/perfis");

  let role: Role;
  try {
    role = await apiServer<Role>(`roles/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <RoleEditor role={role} permissions={await getPermissions()} />
    </FreshOnVisit>
  );
}

export default function EditRolePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditRole params={params} />
    </Suspense>
  );
}
