import type { Metadata } from "next";
import { Suspense } from "react";

import { LogoutButton } from "@/components/auth/LogoutButton";
import { requireUser } from "@/lib/auth/requireUser";

export const metadata: Metadata = { title: "Painel" };

async function Welcome() {
  const { user, company } = await requireUser();

  return (
    <>
      <h1 className="text-3xl font-bold">Olá, {user.name}</h1>
      <p className="text-muted-foreground">{company ? company.name : user.email}</p>
      <LogoutButton />
    </>
  );
}

export default function Page() {
  return (
    <main className="m-auto flex flex-col items-center gap-4 p-6 text-center">
      <Suspense fallback={<p className="text-muted-foreground">Carregando...</p>}>
        <Welcome />
      </Suspense>
    </main>
  );
}
