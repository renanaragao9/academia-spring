import Image from "next/image";
import type { ReactNode } from "react";

import { AuthBrand } from "@/components/auth/AuthBrand";
import barbell from "@/components/auth/images/barbell.jpg";
import { ThemeToggle } from "@/components/ThemeToggle";

export function LoginShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh flex-col bg-card lg:grid lg:grid-cols-[55fr_45fr] lg:bg-background">
      <section className="relative flex flex-1 flex-col justify-between gap-10 overflow-hidden px-[max(1.25rem,env(safe-area-inset-left),env(safe-area-inset-right))] pt-[calc(1rem+env(safe-area-inset-top))] pb-12 text-white max-lg:[@media(max-height:32rem)]:pb-9 lg:sticky lg:top-0 lg:h-dvh lg:p-10 xl:p-14">
        <Image src={barbell} alt="" fill loading="eager" fetchPriority="high" placeholder="blur" sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover object-[50%_35%]" />
        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-black/45" aria-hidden="true" />

        <AuthBrand className="relative" />

        <div className="relative flex max-w-xl flex-col gap-1 max-lg:[@media(max-height:32rem)]:hidden lg:gap-4">
          <p className="text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl lg:text-4xl xl:text-5xl">Seu treino começa aqui.</p>
          <p className="max-w-md text-sm text-white/85 sm:text-base lg:text-lg">Sua ficha, sua evolução e seus pagamentos em um só lugar.</p>
        </div>
      </section>

      <div className="absolute top-[calc(1rem+env(safe-area-inset-top))] right-[max(1.25rem,env(safe-area-inset-right))] z-10 rounded-full bg-background/75 backdrop-blur lg:top-5 lg:right-10 lg:bg-transparent lg:backdrop-blur-none">
        <ThemeToggle />
      </div>

      <section className="relative isolate -mt-6 flex flex-col gap-6 rounded-t-2xl bg-card px-[max(1.25rem,env(safe-area-inset-left),env(safe-area-inset-right))] pt-7 pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-card-foreground max-lg:[@media(max-height:32rem)]:pt-5 lg:mt-0 lg:overflow-hidden lg:rounded-none lg:bg-transparent lg:px-10 lg:pt-20 lg:pb-5">
        <div className="absolute inset-0 -z-10 hidden lg:block" aria-hidden="true">
          <Image src={barbell} alt="" fill sizes="64px" className="scale-125 object-cover opacity-20 blur-3xl dark:opacity-35" />
          <div className="absolute inset-0 bg-radial-[at_100%_0%] from-brand/20 to-transparent to-70%" />
        </div>

        <div className="mx-auto flex w-full max-w-md flex-col gap-6 max-lg:[@media(max-height:32rem)]:gap-4 lg:my-auto lg:max-w-lg lg:gap-8 lg:rounded-sm lg:border lg:bg-card lg:p-10 lg:shadow-2xl lg:shadow-black/20">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-bold tracking-tight lg:text-3xl">Área do aluno</h1>
            <p className="text-base text-muted-foreground max-lg:[@media(max-height:32rem)]:hidden">Entre na sua conta para continuar.</p>
          </div>

          {children}
        </div>

        <footer className="text-center text-sm text-muted-foreground lg:text-left">Desenvolvido por AragaoLabs</footer>
      </section>
    </main>
  );
}
