"use client";

import { ClipboardList, EllipsisVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";

import { ActionsDrawer } from "@/components/ActionsDrawer";
import { CardStat, CardStatGrid } from "@/components/CardStat";
import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useInfiniteSlice } from "@/lib/useInfiniteSlice";
import { TrainingSheetFormDialog } from "@/features/training-sheet/components/TrainingSheetFormDialog";
import { trainingSheetService } from "@/features/training-sheet/services/trainingSheetService";
import type { TrainingSheet, TrainingSheetOptions, FullTrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import { formatIsoDate, optionName } from "@/features/training-sheet/utils/trainingSheetDisplay";
import { ApiError } from "@/lib/api/errors";

interface TrainingSheetsManagerProps {
  sheets: TrainingSheet[];
  lookups: TrainingSheetOptions;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; full: FullTrainingSheet };

export function TrainingSheetsManager({ sheets, lookups, canCreate, canUpdate, canDelete, search }: TrainingSheetsManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(sheets);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [sheetToDelete, setSheetToDelete] = useState<TrainingSheet | null>(null);
  const [actionsSheet, setActionsSheet] = useState<TrainingSheet | null>(null);

  const label = (sheet: TrainingSheet) => sheet.name;

  function open(state: DialogState): void {
    setDialogKey((current) => current + 1);
    setDialog(state);
  }

  async function openEdit(sheet: TrainingSheet): Promise<void> {
    setIsLoading(true);
    try {
      open({ kind: "edit", full: await trainingSheetService.full(sheet.id) });
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Não foi possível carregar a ficha.");
    } finally {
      setIsLoading(false);
    }
  }

  const drawerOptions = actionsSheet
    ? [
        ...(canUpdate ? [{ label: "Editar ficha", icon: Pencil, onSelect: () => void openEdit(actionsSheet) }] : []),
        ...(canDelete ? [{ label: "Apagar ficha", icon: Trash2, destructive: true, onSelect: () => setSheetToDelete(actionsSheet) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {search}
        {canCreate && (
          <Button className="ml-auto h-10 px-4 text-sm" onClick={() => open({ kind: "create" })}>
            <Plus className="size-4" /> Incluir
          </Button>
        )}
      </div>

      {sheets.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={ClipboardList} title="Nenhuma ficha encontrada" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Aluno</TableHead>
              <TableHead>Ficha</TableHead>
              <TableHead>Período</TableHead>
              <TableHead>Ativa</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((sheet) => (
              <TableRow key={sheet.id}>
                <TableCell className="font-medium">{optionName(lookups.students, sheet.studentId)}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{sheet.name}</TableCell>
                <TableCell className="text-muted-foreground">
                  {formatIsoDate(sheet.startDate)} a {formatIsoDate(sheet.endDate)}
                </TableCell>
                <TableCell>
                  <Badge variant={sheet.isActive ? "default" : "secondary"}>{sheet.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ficha ${sheet.id}`} disabled={isLoading} onClick={() => void openEdit(sheet)}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ficha ${sheet.id}`} onClick={() => setSheetToDelete(sheet)}>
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

      {sheets.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((sheet) => (
              <Card key={sheet.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{optionName(lookups.students, sheet.studentId)}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações da ficha ${sheet.id}`} onClick={() => setActionsSheet(sheet)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Ficha" value={sheet.name} />
                    <CardStat label="Início" value={formatIsoDate(sheet.startDate)} />
                    <CardStat label="Fim" value={formatIsoDate(sheet.endDate)} />
                    <CardStat label="Ativa" value={sheet.isActive ? "Sim" : "Não"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsSheet ? label(actionsSheet) : null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsSheet(null)} />

      {dialog && <TrainingSheetFormDialog key={dialogKey} full={dialog.kind === "edit" ? dialog.full : null} options={lookups} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={sheetToDelete ? label(sheetToDelete) : null}
        title="Apagar ficha"
        description="Esta ação não pode ser desfeita."
        warning="Os treinos e exercícios desta ficha também deixam de aparecer."
        successMessage="Ficha apagada."
        errorMessage="Não foi possível apagar a ficha."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (sheetToDelete) await trainingSheetService.remove(sheetToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setSheetToDelete(null)}
      />
    </div>
  );
}
