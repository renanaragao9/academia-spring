import { redirect } from "next/navigation";
import { Suspense } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { CompanyPhotoCard } from "@/features/configuration/components/CompanyPhotoCard";
import { ConfigurationForm } from "@/features/configuration/components/ConfigurationForm";
import { getConfiguration } from "@/features/configuration/server/configurationServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Configurações" };

async function ConfigurationContent() {
  const { permissions, company } = await getPanelContext();

  if (!can(permissions, "configurations.view")) redirect("/app");

  const configuration = await getConfiguration();
  const canSave = configuration ? can(permissions, "configurations.update") : can(permissions, "configurations.create");

  return (
    <>
      {company && <CompanyPhotoCard company={company} canUpdate={can(permissions, "configurations.update")} />}
      <ConfigurationForm key={configuration?.id ?? "new"} configuration={configuration} canSave={canSave} />
    </>
  );
}

export default function ConfigurationPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Configurações</h1>
        <p className="text-muted-foreground">Dados e ajustes gerais da academia.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ConfigurationContent />
      </Suspense>
    </>
  );
}
