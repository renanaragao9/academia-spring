import type { ReactNode } from "react";

import { ThemeToggle } from "@/components/ThemeToggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { HelpMenu } from "@/features/help/components/HelpMenu";
import { PanelBell } from "@/features/notifications/components/PanelBell";
import { UserMenu } from "@/features/panel/components/UserMenu";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import type { AuthUser, Company } from "@/lib/auth/authTypes";

interface PanelHeaderProps {
  user: AuthUser;
  company: Company | null;
  weather?: ReactNode;
}

export function PanelHeader({ user, company, weather }: PanelHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/90 px-3 sm:px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" data-tour="app-menu" />
      <Separator orientation="vertical" className="mr-1 data-vertical:h-5 data-vertical:self-center" />
      {company && (
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium lg:max-w-[35%]">
          <UserAvatar name={company.name} imagePath={company.imagePath} className="size-8" />
          <span className="truncate">{company.name}</span>
        </span>
      )}
      {weather && <div className="shrink-0 lg:absolute lg:left-1/2 lg:-translate-x-1/2">{weather}</div>}
      <div className="ml-auto flex shrink-0 items-center gap-1">
        {company && <PanelBell />}
        <HelpMenu />
        <ThemeToggle />
        <UserMenu user={user} />
      </div>
    </header>
  );
}
