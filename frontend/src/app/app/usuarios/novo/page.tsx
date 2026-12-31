import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { UserEditor } from "@/features/user/components/UserEditor";
import { getRoleOptions } from "@/features/user/server/userServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Novo usuário" };

async function NewUser() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "users.create")) redirect("/app/usuarios");

  return (
    <FreshOnVisit>
      <UserEditor user={null} roles={await getRoleOptions()} />
    </FreshOnVisit>
  );
}

export default function NewUserPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewUser />
    </Suspense>
  );
}
