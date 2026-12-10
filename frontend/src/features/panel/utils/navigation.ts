import type { NavItem } from "@/features/panel/constants/navigation";
import { can } from "@/lib/auth/permissions";

export function filterNavigation(items: readonly NavItem[], permissions: readonly string[]): NavItem[] {
  return items.filter((item) => can(permissions, item.permission));
}

export function isActiveRoute(pathname: string, href: string): boolean {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}
