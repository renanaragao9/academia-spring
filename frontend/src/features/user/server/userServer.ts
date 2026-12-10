import "server-only";

import { filterUsers } from "@/features/user/utils/userDisplay";
import type { RoleOption, UserRecord } from "@/features/user/types/userTypes";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";

export async function getUsers({ search }: { search: string }): Promise<UserRecord[]> {
  const found = filterUsers(await apiServer<UserRecord[]>("users"), search);
  return found;
}

export async function getRoleOptions(): Promise<RoleOption[]> {
  try {
    return (await apiServer<RoleOption[]>("roles")).map(({ id, name }) => ({ id, name }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}
