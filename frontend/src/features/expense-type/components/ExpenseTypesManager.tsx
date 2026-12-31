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
import { ExpenseTypeFormDialog } from "@/features/expense-type/components/ExpenseTypeFormDialog";
import { expenseTypeService } from "@/features/expense-type/services/expenseTypeService";
import type { ExpenseType } from "@/features/expense-type/types/expenseTypeTypes";

interface ExpenseTypesManagerProps {
  expenseTypes: ExpenseType[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; expenseType: ExpenseType };

export function ExpenseTypesManager({ expenseTypes, canCreate, canUpdate, canDelete, search }: ExpenseTypesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(expenseTypes);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [expenseTypeToDelete, setExpenseTypeToDelete] = useState<ExpenseType | null>(null);
  const [actionsExpenseType, setActionsExpenseType] = useState<ExpenseType | null>(null);

  const drawerOptions = actionsExpenseType
    ? [
        ...(canUpdate ? [{ label: "Editar tipo", icon: Pencil, onSelect: () => open({ kind: "edit", expenseType: actionsExpenseType }) }] : []),
        ...(canDelete ? [{ label: "Apagar tipo", icon: Trash2, destructive: true, onSelect: () => setExpenseTypeToDelete(actionsExpenseType) }] : []),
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

      {expenseTypes.length === 0 && (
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
            {visible.map((expenseType) => (
              <TableRow key={expenseType.id}>
                <TableCell className="font-medium">{expenseType.name}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{expenseType.description ?? "-"}</TableCell>
                <TableCell>
                  <Badge variant={expenseType.isActive ? "default" : "secondary"}>{expenseType.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ${expenseType.name}`} onClick={() => open({ kind: "edit", expenseType })}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${expenseType.name}`} onClick={() => setExpenseTypeToDelete(expenseType)}>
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

      {expenseTypes.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((expenseType) => (
              <Card key={expenseType.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{expenseType.name}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${expenseType.name}`} onClick={() => setActionsExpenseType(expenseType)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Ativo" value={expenseType.isActive ? "Sim" : "Não"} />
                    <CardStat label="Descrição" value={expenseType.description ?? "-"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsExpenseType?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsExpenseType(null)} />

      {dialog && <ExpenseTypeFormDialog key={dialogKey} expenseType={dialog.kind === "edit" ? dialog.expenseType : null} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={expenseTypeToDelete?.name ?? null}
        title="Apagar tipo"
        description="Esta ação não pode ser desfeita."
        warning="Para só tirar de uso, desative o tipo em vez de apagar."
        successMessage="Tipo apagado."
        errorMessage="Não foi possível apagar o tipo."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (expenseTypeToDelete) await expenseTypeService.remove(expenseTypeToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setExpenseTypeToDelete(null)}
      />
    </div>
  );
}
