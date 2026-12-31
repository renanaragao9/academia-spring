import { Dumbbell } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { LoginForm } from "@/features/AppStudent/components/LoginForm";
import { getAppStudent } from "@/features/AppStudent/server/appStudentServer";
import { APP_STUDENT_HOME } from "@/features/AppStudent/utils/appStudentPaths";
import { IconCircle } from "@/features/tablet/components/IconCircle";

export const metadata = { title: "Entrar", robots: { index: false, follow: false } };

async function RedirectIfSignedIn() {
  if (await getAppStudent().catch(() => null)) redirect(APP_STUDENT_HOME);

  return null;
}

export default function AppStudentLoginPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-5 py-10">
      <Suspense>
        <RedirectIfSignedIn />
      </Suspense>
      <div className="flex flex-col items-center gap-4 text-center">
        <IconCircle icon={Dumbbell} tone="solid" size="xl" />
        <div>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight">Área do aluno</h1>
          <p className="text-muted-foreground">Seu treino, sua evolução e seu plano no celular.</p>
        </div>
      </div>
      <LoginForm />
    </main>
  );
}
