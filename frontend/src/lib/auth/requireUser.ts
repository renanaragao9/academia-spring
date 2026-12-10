import "server-only";

import { redirect } from "next/navigation";

import type { Session } from "@/lib/auth/authTypes";
import { getSession } from "@/lib/auth/getCurrentUser";

export async function requireUser(signInPath = "/entrar"): Promise<Session> {
  const session = await getSession();
  if (!session) redirect(signInPath);
  return session;
}
