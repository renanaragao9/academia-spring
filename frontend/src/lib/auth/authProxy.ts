import "server-only";

import { NextResponse } from "next/server";

import { apiBaseUrl } from "@/lib/api/server";
import { setToken } from "@/lib/auth/session";

export async function authProxy(request: Request, endpoint: "login" | "register") {
  const headers = new Headers({ Accept: "application/json", "Content-Type": "application/json" });
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) headers.set("X-Forwarded-For", forwardedFor);

  const response = await fetch(`${apiBaseUrl()}/auth/${endpoint}`, {
    method: "POST",
    headers,
    body: await request.text(),
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);

  if (!response.ok) return NextResponse.json({ message: payload?.message ?? payload?.detail, errors: payload?.errors }, { status: response.status });

  await setToken(payload.token);
  return NextResponse.json({ user: payload.user, company: payload.company ?? null });
}
