import { ACTIONS } from "@/features/role/constants/permissionLabels";
import { PERMISSION_SECTIONS } from "@/features/role/constants/permissionSections";
import type { Permission, Role, RoleFormValues } from "@/features/role/types/roleTypes";

export function roleToForm(role: Role): RoleFormValues {
  return { name: role.name, description: role.description ?? "", permissionIds: [...role.permissionIds] };
}

export function filterRoles(roles: readonly Role[], search: string): Role[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...roles];

  return roles.filter((role) => role.name.toLowerCase().includes(term) || (role.description ?? "").toLowerCase().includes(term));
}

export interface PermissionRow {
  resource: string;
  byAction: Partial<Record<(typeof ACTIONS)[number], Permission>>;
}

export function groupPermissions(permissions: readonly Permission[]): PermissionRow[] {
  const rows = new Map<string, PermissionRow>();

  for (const permission of permissions) {
    const action = ACTIONS.find((candidate) => permission.code === `${permission.group}.${candidate}`);
    if (!action) continue;

    const row = rows.get(permission.group) ?? { resource: permission.group, byAction: {} };
    row.byAction[action] = permission;
    rows.set(permission.group, row);
  }

  return [...rows.values()];
}

export function toggleIds(current: readonly number[], ids: readonly number[], checked: boolean): number[] {
  const rest = current.filter((id) => !ids.includes(id));

  return checked ? [...rest, ...ids] : rest;
}

export interface SectionRows {
  title: string;
  description: string;
  rows: PermissionRow[];
}

export function sectionRows(rows: readonly PermissionRow[]): SectionRows[] {
  const sections: SectionRows[] = PERMISSION_SECTIONS.map((section) => ({
    title: section.title,
    description: section.description,
    rows: section.resources.flatMap((resource) => rows.filter((row) => row.resource === resource)),
  }));
  const known = new Set(PERMISSION_SECTIONS.flatMap((section) => section.resources));
  const others = rows.filter((row) => !known.has(row.resource));

  if (others.length > 0) sections.push({ title: "Outros", description: "Demais recursos.", rows: others });

  return sections.filter((section) => section.rows.length > 0);
}
