import "server-only";

import { NextResponse } from "next/server";

import { apiBaseUrl } from "@/lib/api/server";
import { setToken } from "@/lib/auth/session";

// O token volta do backend, vai para o cookie httpOnly e nunca chega ao navegador.
export async function authProxy(request: Request, endpoint: "login" | "register") {
  const response = await fetch(`${apiBaseUrl()}/auth/${endpoint}`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: await request.text(),
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  // repassa só a mensagem e os erros por campo: o corpo cru do backend nunca vai ao navegador
  if (!response.ok) return NextResponse.json({ message: payload?.message ?? payload?.detail, errors: payload?.errors }, { status: response.status });

  await setToken(payload.token);
  return NextResponse.json({ user: payload.user, company: payload.company ?? null });
}
