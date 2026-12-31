"use client";

import { EllipsisVertical, Pencil, Plus, ListChecks, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { ActionsDrawer } from "@/components/ActionsDrawer";
import { CardStat, CardStatGrid } from "@/components/CardStat";
import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useInfiniteSlice } from "@/lib/useInfiniteSlice";
import { TrainingDivisionFormDialog } from "@/features/training-division/components/TrainingDivisionFormDialog";
import { trainingDivisionService } from "@/features/training-division/services/trainingDivisionService";
import type { TrainingDivision } from "@/features/training-division/types/trainingDivisionTypes";

interface TrainingDivisionsManagerProps {
  divisions: TrainingDivision[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; division: TrainingDivision };

export function TrainingDivisionsManager({ divisions, canCreate, canUpdate, canDelete, search }: TrainingDivisionsManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(divisions);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [divisionToDelete, setDivisionToDelete] = useState<TrainingDivision | null>(null);
  const [actionsDivision, setActionsDivision] = useState<TrainingDivision | null>(null);

  const drawerOptions = actionsDivision
    ? [
        ...(canUpdate ? [{ label: "Editar divisão", icon: Pencil, onSelect: () => open({ kind: "edit", division: actionsDivision }) }] : []),
        ...(canDelete ? [{ label: "Apagar divisão", icon: Trash2, destructive: true, onSelect: () => setDivisionToDelete(actionsDivision) }] : []),
      ]
    : [];

  function open(state: DialogState): void {
    setDialogKey((current) => current + 1);
    setDialog(state);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {search}
        {canCreate && (
          <Button className="ml-auto h-10 w-full px-4 text-sm sm:w-auto" onClick={() => open({ kind: "create" })}>
            <Plus className="size-4" /> Incluir
          </Button>
        )}
      </div>

      {divisions.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={ListChecks} title="Nenhuma divisão encontrada" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Ativo</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((division) => (
              <TableRow key={division.id}>
                <TableCell className="font-medium">{division.name}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{division.description ?? "-"}</TableCell>
                <TableCell>
                  <Badge variant={division.isActive ? "default" : "secondary"}>{division.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ${division.name}`} onClick={() => open({ kind: "edit", division })}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${division.name}`} onClick={() => setDivisionToDelete(division)}>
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

      {divisions.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((division) => (
              <Card key={division.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{division.name}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${division.name}`} onClick={() => setActionsDivision(division)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Ativo" value={division.isActive ? "Sim" : "Não"} />
                    <CardStat label="Descrição" value={division.description ?? "-"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsDivision?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsDivision(null)} />

      {dialog && <TrainingDivisionFormDialog key={dialogKey} division={dialog.kind === "edit" ? dialog.division : null} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={divisionToDelete?.name ?? null}
        title="Apagar divisão"
        description="Esta ação não pode ser desfeita."
        warning="Para só tirar de uso, desative a divisão em vez de apagar."
        successMessage="Divisão apagada."
        errorMessage="Não foi possível apagar a divisão."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (divisionToDelete) await trainingDivisionService.remove(divisionToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setDivisionToDelete(null)}
      />
    </div>
  );
}
