import Link from "next/link";

import { APP_NAME } from "@/lib/appName";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="m-auto flex flex-col items-center gap-4 text-center">
      <h1 className="text-3xl font-bold">{APP_NAME}</h1>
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
