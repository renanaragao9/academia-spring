"use client";

import { ClipboardList, EllipsisVertical, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { ActionsDrawer } from "@/components/ActionsDrawer";
import { CardStat, CardStatGrid } from "@/components/CardStat";
import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trainingSheetService } from "@/features/training-sheet/services/trainingSheetService";
import type { SheetTemplate } from "@/features/training-sheet/types/trainingSheetTypes";
import { templateCounts } from "@/features/training-sheet/utils/sheetTemplate";
import { filterByName } from "@/lib/search";
import { useInfiniteSlice } from "@/lib/useInfiniteSlice";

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
  const [actionsTemplate, setActionsTemplate] = useState<SheetTemplate | null>(null);
  const rows = useMemo(() => filterByName(templates, query).map((template) => ({ template, counts: templateCounts(template.payload) })), [templates, query]);
  const { visible, sentinelRef } = useInfiniteSlice(rows);

  const editHref = (template: SheetTemplate) => `/app/modelos-ficha/${template.id}`;

  const drawerOptions = actionsTemplate
    ? [
        ...(canUpdate ? [{ label: "Editar modelo", icon: Pencil, onSelect: () => router.push(editHref(actionsTemplate)) }] : []),
        ...(canDelete ? [{ label: "Apagar modelo", icon: Trash2, destructive: true, onSelect: () => setToDelete(actionsTemplate) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" data-tour="list-toolbar">
        <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar modelo..." aria-label="Buscar modelo" className="h-10 w-full sm:max-w-sm" />
        {canCreate && (
          <Button asChild className="ml-auto h-10 w-full px-4 text-sm sm:w-auto">
            <Link href="/app/modelos-ficha/novo">
              <Plus className="size-4" /> Novo modelo
            </Link>
          </Button>
        )}
      </div>

      {rows.length === 0 && (
        <div className="rounded-sm border bg-card" data-tour="list-items">
          <EmptyState icon={ClipboardList} title={templates.length === 0 ? "Nenhum modelo ainda" : "Nenhum modelo encontrado"} />
        </div>
      )}

      {rows.length > 0 && (
        <div className="hidden overflow-hidden rounded-sm border bg-card md:block" data-tour="list-items">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>Treinos</TableHead>
                <TableHead>Exercícios</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map(({ template, counts }) => (
                <TableRow key={template.id}>
                  <TableCell className="font-medium">{template.name}</TableCell>
                  <TableCell className="text-muted-foreground">{counts.divisions}</TableCell>
                  <TableCell className="text-muted-foreground">{counts.exercises}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      {canUpdate && (
                        <Button asChild variant="ghost" size="icon-sm">
                          <Link href={editHref(template)} aria-label={`Editar ${template.name}`}>
                            <Pencil />
                          </Link>
                        </Button>
                      )}
                      {canDelete && (
                        <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${template.name}`} onClick={() => setToDelete(template)}>
                          <Trash2 />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {rows.length > 0 && (
        <div className="flex flex-col gap-3 md:hidden" data-tour="list-items">
          {visible.map(({ template, counts }) => (
            <Card key={template.id} className="rounded-sm">
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <p className="min-w-0 wrap-break-word font-semibold">{template.name}</p>
                  {(canUpdate || canDelete) && (
                    <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${template.name}`} onClick={() => setActionsTemplate(template)}>
                      <EllipsisVertical />
                    </Button>
                  )}
                </div>
                <CardStatGrid>
                  <CardStat label="Treinos" value={String(counts.divisions)} />
                  <CardStat label="Exercícios" value={String(counts.exercises)} />
                </CardStatGrid>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsTemplate?.name ?? null} options={drawerOptions} onOpenChange={(open) => !open && setActionsTemplate(null)} />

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
