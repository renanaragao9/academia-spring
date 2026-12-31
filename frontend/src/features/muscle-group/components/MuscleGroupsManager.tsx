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
import { MuscleGroupFormDialog } from "@/features/muscle-group/components/MuscleGroupFormDialog";
import { muscleGroupService } from "@/features/muscle-group/services/muscleGroupService";
import type { MuscleGroup } from "@/features/muscle-group/types/muscleGroupTypes";

interface MuscleGroupsManagerProps {
  muscleGroups: MuscleGroup[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; muscleGroup: MuscleGroup };

export function MuscleGroupsManager({ muscleGroups, canCreate, canUpdate, canDelete, search }: MuscleGroupsManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(muscleGroups);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [muscleGroupToDelete, setMuscleGroupToDelete] = useState<MuscleGroup | null>(null);
  const [actionsMuscleGroup, setActionsMuscleGroup] = useState<MuscleGroup | null>(null);

  const drawerOptions = actionsMuscleGroup
    ? [
        ...(canUpdate ? [{ label: "Editar grupo", icon: Pencil, onSelect: () => open({ kind: "edit", muscleGroup: actionsMuscleGroup }) }] : []),
        ...(canDelete ? [{ label: "Apagar grupo", icon: Trash2, destructive: true, onSelect: () => setMuscleGroupToDelete(actionsMuscleGroup) }] : []),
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

      {muscleGroups.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={ListChecks} title="Nenhum grupo encontrado" />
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
            {visible.map((muscleGroup) => (
              <TableRow key={muscleGroup.id}>
                <TableCell className="font-medium">{muscleGroup.name}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{muscleGroup.description ?? "-"}</TableCell>
                <TableCell>
                  <Badge variant={muscleGroup.isActive ? "default" : "secondary"}>{muscleGroup.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ${muscleGroup.name}`} onClick={() => open({ kind: "edit", muscleGroup })}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${muscleGroup.name}`} onClick={() => setMuscleGroupToDelete(muscleGroup)}>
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

      {muscleGroups.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((muscleGroup) => (
              <Card key={muscleGroup.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{muscleGroup.name}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${muscleGroup.name}`} onClick={() => setActionsMuscleGroup(muscleGroup)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Ativo" value={muscleGroup.isActive ? "Sim" : "Não"} />
                    <CardStat label="Descrição" value={muscleGroup.description ?? "-"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsMuscleGroup?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsMuscleGroup(null)} />

      {dialog && <MuscleGroupFormDialog key={dialogKey} muscleGroup={dialog.kind === "edit" ? dialog.muscleGroup : null} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={muscleGroupToDelete?.name ?? null}
        title="Apagar grupo"
        description="Esta ação não pode ser desfeita."
        warning="Para só tirar de uso, desative o grupo em vez de apagar."
        successMessage="Grupo apagado."
        errorMessage="Não foi possível apagar o grupo."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (muscleGroupToDelete) await muscleGroupService.remove(muscleGroupToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setMuscleGroupToDelete(null)}
      />
    </div>
  );
}
