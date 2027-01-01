import { Dumbbell } from "lucide-react";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AuthBackdrop } from "@/components/auth/AuthBackdrop";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LoginForm } from "@/features/AppStudent/components/LoginForm";
import { getAppStudent } from "@/features/AppStudent/server/appStudentServer";
import { APP_STUDENT_HOME } from "@/features/AppStudent/utils/appStudentPaths";
import { IconCircle } from "@/features/tablet/components/IconCircle";
import { APP_NAME } from "@/lib/appName";

export const metadata = { title: "Entrar", robots: { index: false, follow: false } };

async function RedirectIfSignedIn() {
  if (await getAppStudent().catch(() => null)) redirect(APP_STUDENT_HOME);

  return null;
}

export default function AppStudentLoginPage() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden">
      <AuthBackdrop />
      <main className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 pt-[calc(4rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
        <Suspense>
          <RedirectIfSignedIn />
        </Suspense>
        <div className="absolute top-[calc(1rem+env(safe-area-inset-top))] right-4 rounded-full bg-card/80 backdrop-blur">
          <ThemeToggle />
        </div>
        <div className="flex flex-col gap-6 rounded-2xl border border-t-4 border-t-brand bg-card/95 p-6 shadow-2xl shadow-black/20 backdrop-blur animate-in fade-in slide-in-from-bottom-6 duration-500">
          <div className="flex flex-col items-center gap-4 text-center">
            <IconCircle icon={Dumbbell} tone="solid" size="lg" />
            <div>
              <h1 className="text-3xl leading-tight font-extrabold tracking-tight">Área do aluno</h1>
              <p className="text-muted-foreground">Entre para continuar.</p>
            </div>
          </div>
          <LoginForm />
          <footer className="border-t pt-4 text-center text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">{APP_NAME}</p>
            <p>Desenvolvido por AragaoLabs</p>
          </footer>
        </div>
      </main>
    </div>
  );
}
