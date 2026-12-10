import "server-only";

import type { Permission, Role } from "@/features/role/types/roleTypes";
import { filterRoles } from "@/features/role/utils/roleDisplay";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import type { ApiPage } from "@/lib/api/types";

const PER_PAGE = 15;

export async function getRoles({ page, search }: { page: number; search: string }): Promise<ApiPage<Role>> {
  const found = filterRoles(await apiServer<Role[]>("roles"), search);
  const lastPage = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const current = Math.min(page, lastPage);
  const from = (current - 1) * PER_PAGE;
  const data = found.slice(from, from + PER_PAGE);

  return {
    data,
    meta: { current_page: current, last_page: lastPage, per_page: PER_PAGE, total: found.length, from: data.length ? from + 1 : null, to: data.length ? from + data.length : null },
  };
}

export async function getPermissions(): Promise<Permission[]> {
  try {
    return (await apiServer<Permission[]>("permissions")).map(({ id, code, group }) => ({ id, code, group }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}
