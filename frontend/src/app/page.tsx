import type { Metadata } from "next";
import Link from "next/link";

import { APP_NAME } from "@/lib/appName";
import { Button } from "@/components/ui/button";
import { SITE_DESCRIPTION, pageMetadata } from "@/lib/seo";

const TITLE = `${APP_NAME} | Sistema para academia com app e totem`;

export const metadata: Metadata = { ...pageMetadata({ title: TITLE, description: SITE_DESCRIPTION, path: "/" }), title: { absolute: TITLE } };

export default function Home() {
  return (
    <main className="m-auto flex max-w-xl flex-col items-center gap-4 p-6 text-center">
      <h1 className="flex flex-col gap-1 text-3xl font-bold">
        {APP_NAME} <span className="text-lg font-medium text-muted-foreground">Sistema para academia com app do aluno e totem</span>
      </h1>
      <div className="flex gap-2">
        <Button asChild>
          <Link href="/entrar">Entrar</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/cadastro">Criar conta</Link>
        </Button>
      </div>
    </main>
  );
}
