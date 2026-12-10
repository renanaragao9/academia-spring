import { Suspense, type ReactNode } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/features/panel/components/AppSidebar";
import { PanelHeader } from "@/features/panel/components/PanelHeader";
import { getPanelContext } from "@/features/panel/server/panelServer";

async function PanelFrame({ children }: { children: ReactNode }) {
  const { user, company, permissions } = await getPanelContext();

  return (
    <SidebarProvider>
      <AppSidebar permissions={permissions} />
      <SidebarInset className="min-w-0">
        <PanelHeader user={user} company={company} />
        <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 sm:p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  );
}

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <PanelFrame>{children}</PanelFrame>
    </Suspense>
  );
}
