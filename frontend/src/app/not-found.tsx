import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="m-auto flex flex-col items-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-semibold">404 · Página não encontrada</h1>
      <Button asChild>
        <Link href="/">Voltar para o início</Link>
      </Button>
    </main>
  );
}
