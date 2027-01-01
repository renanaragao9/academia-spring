import type { Viewport } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { LoginForm } from "@/features/AppStudent/components/LoginForm";
import { LoginShell } from "@/features/AppStudent/components/LoginShell";
import { getAppStudent } from "@/features/AppStudent/server/appStudentServer";
import { APP_STUDENT_HOME } from "@/features/AppStudent/utils/appStudentPaths";

export const metadata = { title: "Entrar", robots: { index: false, follow: false } };

export const viewport: Viewport = { interactiveWidget: "resizes-content" };

async function RedirectIfSignedIn() {
  if (await getAppStudent().catch(() => null)) redirect(APP_STUDENT_HOME);

  return null;
}

export default function AppStudentLoginPage() {
  return (
    <>
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <LoginShell>
        <FreshOnVisit>
          <LoginForm />
        </FreshOnVisit>
      </LoginShell>
    </>
  );
}
