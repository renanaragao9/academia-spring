import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth/getCurrentUser";

interface RedirectIfAuthenticatedProps {
  destination: string;
}

export async function RedirectIfAuthenticated({ destination }: RedirectIfAuthenticatedProps) {
  let isSignedIn = false;
  try {
    isSignedIn = (await getSession()) !== null;
  } catch {
    isSignedIn = false;
  }

  if (isSignedIn) redirect(destination);
  return null;
}
