import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";

import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { ChatDock, ChatDockSpace } from "@/features/chat/components/ChatDock";
import { PanelChatProvider } from "@/features/chat/components/PanelChatProvider";
import { AppSidebar } from "@/features/panel/components/AppSidebar";
import { BrandStyle } from "@/features/panel/components/BrandStyle";
import { PanelHeader } from "@/features/panel/components/PanelHeader";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { UsageTracker } from "@/features/usage/components/UsageTracker";
import { CityWeather } from "@/features/weather/components/CityWeather";
import { can } from "@/lib/auth/permissions";
import { brazilTodayIso } from "@/lib/dates";
import { brandCss } from "@/lib/brandTheme";

async function PanelFrame({ children }: { children: ReactNode }) {
  await connection();
  const { user, company, primaryColor, city, state, permissions } = await getPanelContext();
  const css = brandCss(primaryColor);
  const hasChat = company !== null && can(permissions, "chat.view");

  return (
    <PanelChatProvider isEnabled={hasChat}>
      <SidebarProvider>
        {css && <BrandStyle css={css} />}
        <AppSidebar permissions={permissions} />
        <UsageTracker />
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
          <div className="flex min-w-0 flex-1 flex-col gap-6 p-4 sm:p-6">
            {children}
            {hasChat && <ChatDockSpace />}
          </div>
        </SidebarInset>
      </SidebarProvider>
      {hasChat && <ChatDock today={brazilTodayIso(new Date())} permissions={{ canSend: can(permissions, "chat.create"), canUpdate: can(permissions, "chat.update"), canDelete: can(permissions, "chat.delete") }} />}
    </PanelChatProvider>
  );
}

export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <PanelFrame>{children}</PanelFrame>
    </Suspense>
  );
}
