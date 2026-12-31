import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { RoleEditor } from "@/features/role/components/RoleEditor";
import { getPermissions } from "@/features/role/server/roleServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Novo perfil" };

async function NewRole() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "roles.create")) redirect("/app/perfis");

  return (
    <FreshOnVisit>
      <RoleEditor role={null} permissions={await getPermissions()} />
    </FreshOnVisit>
  );
}

export default function NewRolePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewRole />
    </Suspense>
  );
}
