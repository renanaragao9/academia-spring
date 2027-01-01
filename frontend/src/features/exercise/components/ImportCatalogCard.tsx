"use client";

import { Download, Dumbbell } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ImportCatalogDialog } from "@/features/exercise/components/ImportCatalogDialog";

export function ImportCatalogCard() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <Card className="rounded-sm" data-tour="overview-catalog">
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
            <Dumbbell className="size-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1">
            <h2 className="font-semibold">Catálogo de exercícios</h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              Comece com 99 exercícios prontos, já separados por 14 grupos musculares e 13 tipos de equipamento. Se importar de novo, o que tiver o mesmo nome é atualizado, sem duplicar.
            </p>
          </div>
        </div>
        <Button className="h-10 px-4 text-sm" onClick={() => setOpen(true)}>
          <Download className="size-4" /> Importar catálogo
        </Button>
      </CardContent>
      <ImportCatalogDialog open={open} onImported={() => router.refresh()} onClose={() => setOpen(false)} />
    </Card>
  );
}
