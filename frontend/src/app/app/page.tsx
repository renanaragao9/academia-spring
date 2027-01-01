import { LayoutDashboard } from "lucide-react";
import { Suspense } from "react";

import { EmptyState } from "@/components/EmptyState";
import { Skeleton } from "@/components/ui/skeleton";
import { ImportCatalogCard } from "@/features/exercise/components/ImportCatalogCard";
import { canImportCatalog } from "@/features/exercise/utils/canImportCatalog";
import { OverviewDashboard, OverviewDashboardSkeleton } from "@/features/panel/components/OverviewDashboard";
import { Shortcuts } from "@/features/panel/components/Shortcuts";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { hasOverview, visibleShortcuts } from "@/features/panel/utils/overview";

export const metadata = { title: "Visão geral" };

async function OverviewContent() {
  const { permissions, company } = await getPanelContext();
  const shortcuts = visibleShortcuts(permissions, company !== null);
  const hasDashboard = hasOverview(permissions);
  const hasCatalog = canImportCatalog(permissions);

  if (shortcuts.length === 0 && !hasDashboard && !hasCatalog) {
    return <EmptyState icon={LayoutDashboard} title="Nada para mostrar aqui" description="Use o menu para abrir as áreas liberadas para você ou peça acesso a quem administra o sistema." />;
  }

  return (
    <>
      {shortcuts.length > 0 && <Shortcuts items={shortcuts} />}
      {hasDashboard && (
        <Suspense fallback={<OverviewDashboardSkeleton />}>
          <OverviewDashboard />
        </Suspense>
      )}
      {hasCatalog && <ImportCatalogCard />}
    </>
  );
}

export default function OverviewPage() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Visão geral</h1>
        <p className="text-muted-foreground">O que precisa de você hoje e como está a academia.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <OverviewContent />
      </Suspense>
    </>
  );
}
