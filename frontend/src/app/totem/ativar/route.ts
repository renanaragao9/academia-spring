import { NextResponse } from "next/server";

import { setTabletToken } from "@/features/tablet/server/tabletServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { endSession } from "@/lib/auth/endSession";

export async function POST(request: Request) {
  const { name, keepSession } = (await request.json().catch(() => ({}))) as { name?: string; keepSession?: boolean };

  try {
    const { token } = await apiServer<{ token: string }>("configurations/tablets", { method: "POST", json: { name } });
    await setTabletToken(token);
  } catch (error) {
    if (error instanceof ApiError) return NextResponse.json({ message: error.message, errors: error.fieldErrors }, { status: error.status });
    throw error;
  }

  if (!keepSession) await endSession();

  return new NextResponse(null, { status: 204 });
}
