import "server-only";

import type { Permission, Role } from "@/features/role/types/roleTypes";
import { filterRoles } from "@/features/role/utils/roleDisplay";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";

export async function getRoles({ search }: { search: string }): Promise<Role[]> {
  const found = filterRoles(await apiServer<Role[]>("roles"), search);
  return found;
}

export async function getPermissions(): Promise<Permission[]> {
  try {
    return (await apiServer<Permission[]>("permissions")).map(({ id, code, group }) => ({ id, code, group }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}
