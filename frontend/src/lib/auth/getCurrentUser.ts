import "server-only";

import { cache } from "react";

import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import type { Session } from "@/lib/auth/authTypes";
import { getToken } from "@/lib/auth/session";

export const getSession = cache(async (): Promise<Session | null> => {
  if (!(await getToken())) return null;

  try {
    return await apiServer<Session>("auth/me");
  } catch (error) {
    if (error instanceof ApiError && error.isUnauthenticated) return null;
    throw error;
  }
});
