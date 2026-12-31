import { NextResponse } from "next/server";

import { appStudentFetch, setAppStudentToken } from "@/features/AppStudent/server/appStudentServer";

export async function POST(request: Request) {
  const headers = new Headers({ "Content-Type": "application/json" });
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) headers.set("X-Forwarded-For", forwardedFor);

  const response = await appStudentFetch("login", { method: "POST", headers, body: await request.text() });
  const payload = await response.json().catch(() => null);
  if (!response.ok) return NextResponse.json({ message: payload?.message ?? payload?.detail, errors: payload?.errors }, { status: response.status });

  if (payload.token) await setAppStudentToken(payload.token);

  return NextResponse.json({ companies: payload.companies });
}
