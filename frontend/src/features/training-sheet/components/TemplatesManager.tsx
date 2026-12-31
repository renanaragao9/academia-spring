"use client";

import { ClipboardList, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { IconCircle } from "@/components/IconCircle";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trainingSheetService } from "@/features/training-sheet/services/trainingSheetService";
import type { SheetTemplate } from "@/features/training-sheet/types/trainingSheetTypes";
import { templateSummary } from "@/features/training-sheet/utils/sheetTemplate";
import { filterByName } from "@/lib/search";

interface TemplatesManagerProps {
  templates: SheetTemplate[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
}

export function TemplatesManager({ templates, canCreate, canUpdate, canDelete }: TemplatesManagerProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [toDelete, setToDelete] = useState<SheetTemplate | null>(null);
  const visible = filterByName(templates, query);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar modelo..." aria-label="Buscar modelo" className="h-10 w-full sm:max-w-sm" />
        {canCreate && (
          <Button asChild className="ml-auto h-10 w-full px-4 text-sm sm:w-auto">
            <Link href="/app/modelos-ficha/novo">
              <Plus className="size-4" /> Novo modelo
            </Link>
          </Button>
        )}
      </div>

      {visible.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={ClipboardList} title={templates.length === 0 ? "Nenhum modelo ainda" : "Nenhum modelo encontrado"} />
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((template) => (
          <Card key={template.id} className="rounded-lg">
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center gap-3">
                <IconCircle icon={ClipboardList} className="size-12 [&_svg]:size-5" />
                <div className="min-w-0">
                  <p className="wrap-break-word text-lg font-semibold">{template.name}</p>
                  <p className="text-sm text-muted-foreground">{templateSummary(template.payload)}</p>
                </div>
              </div>
              {(canUpdate || canDelete) && (
                <div className="flex gap-2">
                  {canUpdate && (
                    <Button asChild variant="outline" size="sm" className="flex-1">
                      <Link href={`/app/modelos-ficha/${template.id}`}>
                        <Pencil /> Editar
                      </Link>
                    </Button>
                  )}
                  {canDelete && (
                    <Button variant="outline" size="sm" className="flex-1 text-destructive hover:text-destructive" onClick={() => setToDelete(template)}>
                      <Trash2 /> Apagar
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <DeleteDialog
        name={toDelete?.name ?? null}
        title="Apagar modelo"
        warning="As fichas já criadas com ele não mudam."
        successMessage="Modelo apagado."
        errorMessage="Não foi possível apagar o modelo."
        onConfirm={async () => {
          if (toDelete) await trainingSheetService.removeTemplate(toDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(open) => !open && setToDelete(null)}
      />
    </div>
  );
}
