import "server-only";

import { cookies } from "next/headers";

import type { PublicCompany } from "@/features/landing/types/landingTypes";
import type { TabletDevice, TabletHome } from "@/features/tablet/types/tabletTypes";
import { ApiError } from "@/lib/api/errors";
import { apiBaseUrl, apiServer } from "@/lib/api/server";

const COOKIE_NAME = "ac_totem";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 400;

export async function setTabletToken(token: string): Promise<void> {
  (await cookies()).set(COOKIE_NAME, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/totem", maxAge: MAX_AGE_SECONDS });
}

export async function tabletFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  headers.set("X-Tablet-Token", (await cookies()).get(COOKIE_NAME)?.value ?? "");

  return fetch(`${apiBaseUrl()}/tablet/${path}`, { ...init, headers, cache: "no-store" });
}

export async function getTabletHome(): Promise<TabletHome> {
  const response = await tabletFetch("home");
  if (response.status === 401) return { status: "inactive" };
  if (response.ok) return { status: "ready", company: (await response.json()) as PublicCompany };

  const failure = (await response.json().catch(() => null)) as { message?: string; detail?: string } | null;

  return { status: "unavailable", message: failure?.message ?? failure?.detail ?? "Não foi possível abrir o totem agora." };
}

export async function getTablets(): Promise<TabletDevice[]> {
  try {
    return await apiServer<TabletDevice[]>("configurations/tablets");
  } catch (error) {
    if (error instanceof ApiError && error.status === 409) return [];
    throw error;
  }
}
