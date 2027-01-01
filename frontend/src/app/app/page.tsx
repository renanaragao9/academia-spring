import { LayoutDashboard } from "lucide-react";
import { Suspense } from "react";

import { EmptyState } from "@/components/EmptyState";
import { PageTitle } from "@/components/PageTitle";
import { Skeleton } from "@/components/ui/skeleton";
import { canImportCatalog } from "@/features/exercise/utils/canImportCatalog";
import { OnboardingCard } from "@/features/onboarding/components/OnboardingCard";
import { getOnboardingSteps } from "@/features/onboarding/server/onboardingServer";
import { OverviewDashboard, OverviewDashboardSkeleton } from "@/features/panel/components/OverviewDashboard";
import { Shortcuts } from "@/features/panel/components/Shortcuts";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { hasOverview, visibleShortcuts } from "@/features/panel/utils/overview";

export const metadata = { title: "Visão geral" };

async function OverviewContent() {
  const { permissions, company } = await getPanelContext();
  const shortcuts = visibleShortcuts(permissions, company !== null);
  const hasDashboard = hasOverview(permissions);
  const steps = await getOnboardingSteps(permissions, company !== null);

  if (shortcuts.length === 0 && !hasDashboard && steps.length === 0) {
    return <EmptyState icon={LayoutDashboard} title="Nada para mostrar aqui" description="Use o menu para abrir as áreas liberadas para você ou peça acesso a quem administra o sistema." />;
  }

  return (
    <>
      {steps.length > 0 && <OnboardingCard steps={steps} canImport={canImportCatalog(permissions)} />}
      {shortcuts.length > 0 && <Shortcuts items={shortcuts} />}
      {hasDashboard && (
        <Suspense fallback={<OverviewDashboardSkeleton />}>
          <OverviewDashboard />
        </Suspense>
      )}
    </>
  );
}

export default function OverviewPage() {
  return (
    <>
      <PageTitle title="Visão geral" description="O que precisa de você hoje e como está a academia." />

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <OverviewContent />
      </Suspense>
    </>
  );
}
