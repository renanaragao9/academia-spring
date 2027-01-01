import { Suspense } from "react";

import { ImportCatalogCard } from "@/features/exercise/components/ImportCatalogCard";
import { canImportCatalog } from "@/features/exercise/utils/canImportCatalog";

import { MonthlyFeesCard, StatCardSkeleton, StudentsCard, TrainingSheetsCard, UsersCard } from "@/features/panel/components/OverviewCards";
import { getPanelContext } from "@/features/panel/server/panelServer";

export const metadata = { title: "Visão geral" };

async function CatalogContent() {
  const { permissions } = await getPanelContext();

  return canImportCatalog(permissions) ? <ImportCatalogCard /> : null;
}

export default function OverviewPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Visão geral</h1>
        <p className="text-muted-foreground">Acompanhe sua academia em um só lugar.</p>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-tour="overview-cards">
        {[StudentsCard, TrainingSheetsCard, MonthlyFeesCard, UsersCard].map((Card, index) => (
          <Suspense key={index} fallback={<StatCardSkeleton />}>
            <Card />
          </Suspense>
        ))}
      </section>

      <Suspense fallback={null}>
        <CatalogContent />
      </Suspense>
    </>
  );
}
