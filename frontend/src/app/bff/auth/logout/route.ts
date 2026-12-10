import { NextResponse } from "next/server";

import { apiBaseUrl } from "@/lib/api/server";
import { clearToken, getToken } from "@/lib/auth/session";

export async function POST() {
  const token = await getToken();
  if (token) {
    await fetch(`${apiBaseUrl()}/auth/logout`, { method: "POST", headers: { Accept: "application/json", Authorization: `Bearer ${token}` } }).catch(() => null);
  }
  await clearToken();
  return new NextResponse(null, { status: 204 });
}
