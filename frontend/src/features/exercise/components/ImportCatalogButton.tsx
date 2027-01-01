"use client";

import { Download } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ImportCatalogDialog } from "@/features/exercise/components/ImportCatalogDialog";

export function ImportCatalogButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="outline" className="h-10 px-4 text-sm" onClick={() => setOpen(true)}>
        <Download className="size-4" /> Importar prontos (opcional)
      </Button>
      <ImportCatalogDialog open={open} onImported={() => router.refresh()} onClose={() => setOpen(false)} />
    </>
  );
}
