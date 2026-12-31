"use client";

import { EllipsisVertical, Pencil, Plus, Banknote, Trash2, CircleDollarSign, CalendarPlus } from "lucide-react";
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
import { MonthlyFeeFormDialog } from "@/features/monthly-fee/components/MonthlyFeeFormDialog";
import { monthlyFeeService } from "@/features/monthly-fee/services/monthlyFeeService";
import type { MonthlyFee, MonthlyFeeOptions } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { formatIsoDate, optionName, statusLabel } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { ApiError } from "@/lib/api/errors";
import { formatBrl } from "@/lib/numbers";

interface MonthlyFeesManagerProps {
  fees: MonthlyFee[];
  lookups: MonthlyFeeOptions;
  defaultStudentId?: number;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; fee: MonthlyFee };

export function MonthlyFeesManager({ fees, lookups, defaultStudentId, canCreate, canUpdate, canDelete, search }: MonthlyFeesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(fees);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [feeToDelete, setFeeToDelete] = useState<MonthlyFee | null>(null);
  const [actionsFee, setActionsFee] = useState<MonthlyFee | null>(null);

  async function run(action: () => Promise<unknown>, success: string): Promise<void> {
    try {
      await action();
      toast.success(success);
      router.refresh();
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Não foi possível concluir. Tente novamente.");
    }
  }

  const pay = (fee: MonthlyFee) => run(() => monthlyFeeService.pay(fee.id), "Pagamento registrado.");

  const generateNext = (fee: MonthlyFee) =>
    run(
      () =>
        monthlyFeeService.store({
          studentId: fee.studentId,
          planTypeId: fee.planTypeId,
          paymentTypeId: fee.paymentTypeId,
          startDate: fee.endDate,
          endDate: null,
          dueDate: null,
          fullPayment: fee.fullPayment,
          discountPayment: fee.discountPayment,
          datePayment: null,
          amountPaid: null,
          status: "pending",
        }),
      "Próxima mensalidade criada.",
    );

  const drawerOptions = actionsFee
    ? [
        ...(canUpdate && actionsFee.status === "pending" ? [{ label: "Registrar pagamento", icon: CircleDollarSign, onSelect: () => void pay(actionsFee) }] : []),
        ...(canCreate && actionsFee.status !== "canceled" ? [{ label: "Gerar próxima mensalidade", icon: CalendarPlus, onSelect: () => void generateNext(actionsFee) }] : []),
        ...(canUpdate ? [{ label: "Editar mensalidade", icon: Pencil, onSelect: () => open({ kind: "edit", fee: actionsFee }) }] : []),
        ...(canDelete ? [{ label: "Apagar mensalidade", icon: Trash2, destructive: true, onSelect: () => setFeeToDelete(actionsFee) }] : []),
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

      {fees.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={Banknote} title="Nenhuma mensalidade encontrada" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              {!defaultStudentId && <TableHead>Aluno</TableHead>}
              <TableHead>Plano</TableHead>
              <TableHead>Período</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Situação</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((fee) => (
              <TableRow key={fee.id}>
                {!defaultStudentId && <TableCell className="max-w-xs truncate font-medium">{optionName(lookups.students, fee.studentId)}</TableCell>}
                <TableCell className="text-muted-foreground">{optionName(lookups.planTypes, fee.planTypeId)}</TableCell>
                <TableCell className="text-muted-foreground">
                  {formatIsoDate(fee.startDate)} a {formatIsoDate(fee.endDate)}
                  <span className="block text-xs">Vence {formatIsoDate(fee.dueDate)}</span>
                </TableCell>
                <TableCell>{formatBrl(fee.fullPayment - (fee.discountPayment ?? 0))}</TableCell>
                <TableCell>
                  <Badge variant={fee.status === "paid" ? "default" : fee.overdue ? "destructive" : "secondary"}>{statusLabel(fee)}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && fee.status === "pending" && (
                      <Button size="icon-sm" aria-label={`Registrar pagamento da mensalidade ${fee.id}`} title="Registrar pagamento" onClick={() => void pay(fee)}>
                        <CircleDollarSign />
                      </Button>
                    )}
                    {canCreate && fee.status !== "canceled" && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Gerar próxima mensalidade de ${fee.id}`} title="Gerar próxima mensalidade" onClick={() => void generateNext(fee)}>
                        <CalendarPlus />
                      </Button>
                    )}
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar mensalidade ${fee.id}`} onClick={() => open({ kind: "edit", fee })}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar mensalidade ${fee.id}`} onClick={() => setFeeToDelete(fee)}>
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

      {fees.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((fee) => (
              <Card key={fee.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{optionName(lookups.students, fee.studentId)}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações da mensalidade ${fee.id}`} onClick={() => setActionsFee(fee)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Plano" value={optionName(lookups.planTypes, fee.planTypeId)} />
                    <CardStat label="Forma de pagamento" value={optionName(lookups.paymentTypes, fee.paymentTypeId)} />
                    <CardStat label="Início" value={formatIsoDate(fee.startDate)} />
                    <CardStat label="Fim" value={formatIsoDate(fee.endDate)} />
                    <CardStat label="Valor" value={formatBrl(fee.fullPayment - (fee.discountPayment ?? 0))} />
                    <CardStat label="Situação" value={statusLabel(fee)} />
                    <CardStat label="Vencimento" value={formatIsoDate(fee.dueDate)} />
                  </CardStatGrid>
                  {canUpdate && fee.status === "pending" && (
                    <Button className="w-full" onClick={() => void pay(fee)}>
                      <CircleDollarSign /> Registrar pagamento
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsFee ? optionName(lookups.students, actionsFee.studentId) : null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsFee(null)} />

      {dialog && <MonthlyFeeFormDialog key={dialogKey} defaultStudentId={defaultStudentId} fee={dialog.kind === "edit" ? dialog.fee : null} options={lookups} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={feeToDelete ? optionName(lookups.students, feeToDelete.studentId) : null}
        title="Apagar mensalidade"
        description="Esta ação não pode ser desfeita."
        warning="Para manter o histórico, prefira marcar a mensalidade como cancelada."
        successMessage="Mensalidade apagada."
        errorMessage="Não foi possível apagar a mensalidade."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (feeToDelete) await monthlyFeeService.remove(feeToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setFeeToDelete(null)}
      />
    </div>
  );
}
