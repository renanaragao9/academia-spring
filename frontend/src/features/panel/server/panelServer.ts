import "server-only";

import { cache } from "react";

import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import type { Session } from "@/lib/auth/authTypes";
import { requireUser } from "@/lib/auth/requireUser";

export const getPanelContext = cache(async (): Promise<Session> => requireUser());

export async function countRecords(path: string): Promise<number | null> {
  try {
    return (await apiServer<unknown[]>(path)).length;
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return null;
    throw error;
  }
}
