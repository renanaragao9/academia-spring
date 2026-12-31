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
import { EquipmentTypeFormDialog } from "@/features/equipment-type/components/EquipmentTypeFormDialog";
import { equipmentTypeService } from "@/features/equipment-type/services/equipmentTypeService";
import type { EquipmentType } from "@/features/equipment-type/types/equipmentTypeTypes";

interface EquipmentTypesManagerProps {
  equipmentTypes: EquipmentType[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; equipmentType: EquipmentType };

export function EquipmentTypesManager({ equipmentTypes, canCreate, canUpdate, canDelete, search }: EquipmentTypesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(equipmentTypes);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [equipmentTypeToDelete, setEquipmentTypeToDelete] = useState<EquipmentType | null>(null);
  const [actionsEquipmentType, setActionsEquipmentType] = useState<EquipmentType | null>(null);

  const drawerOptions = actionsEquipmentType
    ? [
        ...(canUpdate ? [{ label: "Editar tipo", icon: Pencil, onSelect: () => open({ kind: "edit", equipmentType: actionsEquipmentType }) }] : []),
        ...(canDelete ? [{ label: "Apagar tipo", icon: Trash2, destructive: true, onSelect: () => setEquipmentTypeToDelete(actionsEquipmentType) }] : []),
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

      {equipmentTypes.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={ListChecks} title="Nenhum tipo encontrado" />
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
            {visible.map((equipmentType) => (
              <TableRow key={equipmentType.id}>
                <TableCell className="font-medium">{equipmentType.name}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{equipmentType.description ?? "-"}</TableCell>
                <TableCell>
                  <Badge variant={equipmentType.isActive ? "default" : "secondary"}>{equipmentType.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ${equipmentType.name}`} onClick={() => open({ kind: "edit", equipmentType })}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${equipmentType.name}`} onClick={() => setEquipmentTypeToDelete(equipmentType)}>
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

      {equipmentTypes.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((equipmentType) => (
              <Card key={equipmentType.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{equipmentType.name}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${equipmentType.name}`} onClick={() => setActionsEquipmentType(equipmentType)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Ativo" value={equipmentType.isActive ? "Sim" : "Não"} />
                    <CardStat label="Descrição" value={equipmentType.description ?? "-"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsEquipmentType?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsEquipmentType(null)} />

      {dialog && <EquipmentTypeFormDialog key={dialogKey} equipmentType={dialog.kind === "edit" ? dialog.equipmentType : null} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={equipmentTypeToDelete?.name ?? null}
        title="Apagar tipo"
        description="Esta ação não pode ser desfeita."
        warning="Para só tirar de uso, desative o tipo em vez de apagar."
        successMessage="Tipo apagado."
        errorMessage="Não foi possível apagar o tipo."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (equipmentTypeToDelete) await equipmentTypeService.remove(equipmentTypeToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setEquipmentTypeToDelete(null)}
      />
    </div>
  );
}
