import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { TabletsManager } from "@/features/tablet/components/TabletsManager";
import { getTablets } from "@/features/tablet/server/tabletServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Totem dos alunos" };

async function TabletsContent() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "configurations.view")) redirect("/app");

  return <TabletsManager tablets={await getTablets()} canCreate={can(permissions, "configurations.create")} canDelete={can(permissions, "configurations.delete")} />;
}

export default function TabletsPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Totem dos alunos</h1>
        <p className="text-muted-foreground">Tela da recepção para o aluno fazer check-in, ver a ficha, a evolução e os planos.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <TabletsContent />
      </Suspense>
    </>
  );
}
