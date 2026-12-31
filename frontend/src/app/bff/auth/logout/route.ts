import { NextResponse } from "next/server";

import { endSession } from "@/lib/auth/endSession";

export async function POST() {
  await endSession();
  return new NextResponse(null, { status: 204 });
}
