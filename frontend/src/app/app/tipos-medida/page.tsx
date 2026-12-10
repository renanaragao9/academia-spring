import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { MeasurementTypesManager } from "@/features/measurement-type/components/MeasurementTypesManager";
import { getMeasurementTypes } from "@/features/measurement-type/server/measurementTypeServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Tipos de medida" };

async function MeasurementTypesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "measurement-types.view")) redirect("/app");

  const measurementTypes = await getMeasurementTypes({ search });

  return (
    <>
      <MeasurementTypesManager
        measurementTypes={measurementTypes}
        canCreate={can(permissions, "measurement-types.create")}
        canUpdate={can(permissions, "measurement-types.update")}
        canDelete={can(permissions, "measurement-types.delete")}
        search={<SearchForm action="/app/tipos-medida" defaultValue={search} placeholder="Buscar por nome ou descrição" />}
      />
    </>
  );
}

export default function MeasurementTypesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Tipos de medida</h1>
        <p className="text-muted-foreground">Medidas registradas nas avaliações.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <MeasurementTypesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
