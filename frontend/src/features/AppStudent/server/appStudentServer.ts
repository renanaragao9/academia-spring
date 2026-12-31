import "server-only";

import { cookies } from "next/headers";
import { cache } from "react";

import type { AppStudent } from "@/features/AppStudent/types/appStudentTypes";
import { ApiError } from "@/lib/api/errors";
import { unwrap } from "@/lib/api/request";
import { apiBaseUrl } from "@/lib/api/server";

const COOKIE_NAME = "ac_student";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export async function setAppStudentToken(token: string): Promise<void> {
  (await cookies()).set(COOKIE_NAME, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/aluno", maxAge: MAX_AGE_SECONDS });
}

export async function clearAppStudentToken(): Promise<void> {
  (await cookies()).delete({ name: COOKIE_NAME, path: "/aluno" });
}

export async function appStudentFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("X-Student-Token", (await cookies()).get(COOKIE_NAME)?.value ?? "");

  return fetch(`${apiBaseUrl()}/app-student/${path}`, { ...init, headers, cache: "no-store" });
}

export const getAppStudent = cache(async (): Promise<AppStudent | null> => {
  if (!(await cookies()).get(COOKIE_NAME)?.value) return null;

  try {
    return await unwrap<AppStudent>(await appStudentFetch("me"));
  } catch (error) {
    if (error instanceof ApiError && error.isUnauthenticated) return null;
    throw error;
  }
});
