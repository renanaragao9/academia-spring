import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { EquipmentTypesManager } from "@/features/equipment-type/components/EquipmentTypesManager";
import { getEquipmentTypes } from "@/features/equipment-type/server/equipmentTypeServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Tipos de equipamento" };

async function EquipmentTypesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "equipment-types.view")) redirect("/app");

  const equipmentTypes = await getEquipmentTypes({ search });

  return (
    <>
      <EquipmentTypesManager
        equipmentTypes={equipmentTypes}
        canCreate={can(permissions, "equipment-types.create")}
        canUpdate={can(permissions, "equipment-types.update")}
        canDelete={can(permissions, "equipment-types.delete")}
        search={<SearchForm action="/app/tipos-equipamento" defaultValue={search} placeholder="Buscar por nome ou descrição" />}
      />
    </>
  );
}

export default function EquipmentTypesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Tipos de equipamento</h1>
        <p className="text-muted-foreground">Equipamentos usados nos exercícios.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <EquipmentTypesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
