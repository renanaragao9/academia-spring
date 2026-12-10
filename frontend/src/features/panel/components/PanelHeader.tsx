import { Building2 } from "lucide-react";

import { ThemeToggle } from "@/components/ThemeToggle";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { UserMenu } from "@/features/panel/components/UserMenu";
import type { AuthUser, Company } from "@/lib/auth/authTypes";

interface PanelHeaderProps {
  user: AuthUser;
  company: Company | null;
}

export function PanelHeader({ user, company }: PanelHeaderProps) {
  return (
    <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/90 px-3 sm:px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-1 data-vertical:h-5 data-vertical:self-center" />
      {company && (
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium">
          <Building2 className="size-4 shrink-0 text-brand" aria-hidden="true" />
          <span className="truncate">{company.name}</span>
        </span>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-1">
        <ThemeToggle />
        <UserMenu user={user} />
      </div>
    </header>
  );
}
