"use client";

import { Dumbbell } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { APP_NAME } from "@/lib/appName";
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarRail, useSidebar } from "@/components/ui/sidebar";
import { useChat } from "@/features/chat/components/ChatProvider";
import { badgeLabel } from "@/features/chat/utils/chat";
import { CHAT_ROUTE, NAVIGATION_GROUPS } from "@/features/panel/constants/navigation";
import { filterGroups, isActiveRoute } from "@/features/panel/utils/navigation";

export function AppSidebar({ permissions }: { permissions: string[] }) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const { unread } = useChat();
  const closeMobile = () => setOpenMobile(false);
  const groups = filterGroups(NAVIGATION_GROUPS, permissions);

  return (
    <Sidebar collapsible="icon" data-tour="app-menu">
      <SidebarHeader>
        <Link href="/app" onClick={closeMobile} className="flex items-center gap-2 px-2 py-1.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand text-brand-foreground">
            <Dumbbell className="size-5" aria-hidden="true" />
          </span>
          <span className="truncate text-lg font-extrabold tracking-tight group-data-[collapsible=icon]:hidden">{APP_NAME}</span>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {groups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-sm">{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-1">
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton asChild className="h-10 gap-3 text-base [&_svg]:size-5" isActive={isActiveRoute(pathname, item.href)} tooltip={item.label}>
                      <Link href={item.href} target={item.opensInNewTab ? "_blank" : undefined} onClick={closeMobile}>
                        <item.icon />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                    {item.href === CHAT_ROUTE && unread > 0 && (
                      <SidebarMenuBadge aria-label={`${unread} mensagens não lidas`} className="top-2.5 rounded-full bg-brand px-1.5 font-bold text-brand-foreground peer-hover/menu-button:text-brand-foreground peer-data-active/menu-button:text-brand-foreground">
                        {badgeLabel(unread)}
                      </SidebarMenuBadge>
                    )}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  );
}
