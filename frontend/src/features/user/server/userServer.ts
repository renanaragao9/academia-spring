import "server-only";

import { filterUsers } from "@/features/user/utils/userDisplay";
import type { RoleOption, UserRecord } from "@/features/user/types/userTypes";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import type { ApiPage } from "@/lib/api/types";

const PER_PAGE = 15;

export async function getUsers({ page, search }: { page: number; search: string }): Promise<ApiPage<UserRecord>> {
  const found = filterUsers(await apiServer<UserRecord[]>("users"), search);
  const lastPage = Math.max(1, Math.ceil(found.length / PER_PAGE));
  const current = Math.min(page, lastPage);
  const from = (current - 1) * PER_PAGE;
  const data = found.slice(from, from + PER_PAGE);

  return {
    data,
    meta: { current_page: current, last_page: lastPage, per_page: PER_PAGE, total: found.length, from: data.length ? from + 1 : null, to: data.length ? from + data.length : null },
  };
}

export async function getRoleOptions(): Promise<RoleOption[]> {
  try {
    return (await apiServer<RoleOption[]>("roles")).map(({ id, name }) => ({ id, name }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}
