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
import { PaymentTypeFormDialog } from "@/features/payment-type/components/PaymentTypeFormDialog";
import { paymentTypeService } from "@/features/payment-type/services/paymentTypeService";
import type { PaymentType } from "@/features/payment-type/types/paymentTypeTypes";

interface PaymentTypesManagerProps {
  paymentTypes: PaymentType[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; paymentType: PaymentType };

export function PaymentTypesManager({ paymentTypes, canCreate, canUpdate, canDelete, search }: PaymentTypesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(paymentTypes);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [paymentTypeToDelete, setPaymentTypeToDelete] = useState<PaymentType | null>(null);
  const [actionsPaymentType, setActionsPaymentType] = useState<PaymentType | null>(null);

  const drawerOptions = actionsPaymentType
    ? [
        ...(canUpdate ? [{ label: "Editar forma", icon: Pencil, onSelect: () => open({ kind: "edit", paymentType: actionsPaymentType }) }] : []),
        ...(canDelete ? [{ label: "Apagar forma", icon: Trash2, destructive: true, onSelect: () => setPaymentTypeToDelete(actionsPaymentType) }] : []),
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

      {paymentTypes.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={ListChecks} title="Nenhuma forma encontrada" />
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
            {visible.map((paymentType) => (
              <TableRow key={paymentType.id}>
                <TableCell className="font-medium">{paymentType.name}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{paymentType.description ?? "-"}</TableCell>
                <TableCell>
                  <Badge variant={paymentType.isActive ? "default" : "secondary"}>{paymentType.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ${paymentType.name}`} onClick={() => open({ kind: "edit", paymentType })}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${paymentType.name}`} onClick={() => setPaymentTypeToDelete(paymentType)}>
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

      {paymentTypes.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((paymentType) => (
              <Card key={paymentType.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{paymentType.name}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${paymentType.name}`} onClick={() => setActionsPaymentType(paymentType)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Ativo" value={paymentType.isActive ? "Sim" : "Não"} />
                    <CardStat label="Descrição" value={paymentType.description ?? "-"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsPaymentType?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsPaymentType(null)} />

      {dialog && <PaymentTypeFormDialog key={dialogKey} paymentType={dialog.kind === "edit" ? dialog.paymentType : null} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={paymentTypeToDelete?.name ?? null}
        title="Apagar forma"
        description="Esta ação não pode ser desfeita."
        warning="Para só tirar de uso, desative a forma em vez de apagar."
        successMessage="Forma apagada."
        errorMessage="Não foi possível apagar a forma."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (paymentTypeToDelete) await paymentTypeService.remove(paymentTypeToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setPaymentTypeToDelete(null)}
      />
    </div>
  );
}
