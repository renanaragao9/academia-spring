import { NextResponse } from "next/server";

import { appStudentFetch, clearAppStudentToken } from "@/features/AppStudent/server/appStudentServer";

export async function POST() {
  await appStudentFetch("logout", { method: "POST" }).catch(() => null);
  await clearAppStudentToken();

  return new NextResponse(null, { status: 204 });
}
