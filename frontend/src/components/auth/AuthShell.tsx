import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { AuthBrand } from "@/components/auth/AuthBrand";
import dumbbells from "@/components/auth/images/dumbbells.jpg";
import { RedirectIfAuthenticated } from "@/components/auth/RedirectIfAuthenticated";
import { ThemeToggle } from "@/components/ThemeToggle";

interface AuthShellProps {
  signedInDestination?: string;
  hero: ReactNode;
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({ signedInDestination, hero, title, description, children }: AuthShellProps) {
  return (
    <main className="grid min-h-dvh bg-background lg:h-dvh lg:grid-cols-[55fr_45fr]">
      {signedInDestination && (
        <Suspense>
          <RedirectIfAuthenticated destination={signedInDestination} />
        </Suspense>
      )}

      <section className="hidden min-h-0 lg:block">{hero}</section>

      <section className="relative isolate min-h-0 overflow-hidden">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <Image src={dumbbells} alt="" fill sizes="64px" className="scale-125 object-cover opacity-20 blur-3xl dark:opacity-35" />
          <div className="absolute inset-0 bg-radial-[at_100%_0%] from-brand/20 to-transparent to-70%" />
        </div>

        <div className="flex min-h-dvh flex-col px-4 py-5 sm:px-10 lg:h-full lg:min-h-0 lg:overflow-y-auto">
          <div className="flex min-h-10 items-center justify-between">
            <AuthBrand className="lg:invisible" />
            <ThemeToggle />
          </div>

          <div className="mx-auto my-auto w-full max-w-lg py-6">
            <div className="flex flex-col gap-8 rounded-sm border bg-card p-6 text-card-foreground shadow-2xl shadow-black/20 sm:p-10">
              <div className="flex flex-col gap-1">
                <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
                <p className="text-base text-muted-foreground">{description}</p>
              </div>

              {children}
            </div>
          </div>

          <footer className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>Desenvolvido por AragaoLabs</p>
            <Link href="/" className="font-semibold text-primary hover:underline">
              Início
            </Link>
          </footer>
        </div>
      </section>
    </main>
  );
}
