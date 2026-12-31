import { TabletSmartphone } from "lucide-react";

import { Button } from "@/components/ui/button";
import { IconCircle } from "@/features/tablet/components/IconCircle";

export function TabletUnavailable({ title, description, canActivate = false }: { title: string; description: string; canActivate?: boolean }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 bg-background p-6 text-center">
      <IconCircle icon={TabletSmartphone} size="xl" />
      <h1 className="text-3xl font-bold tracking-tight text-balance">{title}</h1>
      <p className="max-w-md text-lg text-muted-foreground">{description}</p>
      <Button asChild size="lg">
        <a href={canActivate ? "/app/totens" : "/totem"}>{canActivate ? "Ativar aparelho" : "Tentar de novo"}</a>
      </Button>
    </main>
  );
}
