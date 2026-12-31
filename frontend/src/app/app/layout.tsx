import { Suspense, type ReactNode } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/features/panel/components/AppSidebar";
import { BrandStyle } from "@/features/panel/components/BrandStyle";
import { PanelHeader } from "@/features/panel/components/PanelHeader";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { CityWeather } from "@/features/weather/components/CityWeather";
import { brandCss } from "@/lib/brandTheme";

async function PanelFrame({ children }: { children: ReactNode }) {
  const { user, company, primaryColor, city, state, permissions } = await getPanelContext();
  const css = brandCss(primaryColor);

  return (
    <SidebarProvider>
      {css && <BrandStyle css={css} />}
      <AppSidebar permissions={permissions} />
      <SidebarInset className="min-w-0">
        <PanelHeader
          user={user}
          company={company}
          weather={
            <Suspense fallback={null}>
              <CityWeather city={city} state={state} />
            </Suspense>
          }
        />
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
