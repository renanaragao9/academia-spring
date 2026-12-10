import type { NavGroup, NavItem } from "@/features/panel/constants/navigation";
import { can } from "@/lib/auth/permissions";

export function filterNavigation(items: readonly NavItem[], permissions: readonly string[]): NavItem[] {
  return items.filter((item) => can(permissions, item.permission));
}

export function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function filterGroups(groups: readonly NavGroup[], permissions: readonly string[]): NavGroup[] {
  return groups.map((group) => ({ ...group, items: filterNavigation(group.items, permissions) })).filter((group) => group.items.length > 0);
}
