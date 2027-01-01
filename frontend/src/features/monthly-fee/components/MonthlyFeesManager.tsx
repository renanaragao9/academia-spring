"use client";

import { EllipsisVertical, Pencil, Plus, Banknote, Trash2, CircleDollarSign, CalendarPlus, Receipt } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { ActionsDrawer } from "@/components/ActionsDrawer";
import { CardStat, CardStatGrid } from "@/components/CardStat";
import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { SectionTitle } from "@/components/SectionTitle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatPeriod } from "@/lib/dates";
import { toast } from "@/lib/toast";
import { useInfiniteSlice } from "@/lib/useInfiniteSlice";
import { cn } from "@/lib/utils";
import { StudentLink } from "@/features/student/components/StudentLink";
import { monthlyFeeService } from "@/features/monthly-fee/services/monthlyFeeService";
import type { MonthlyFee, MonthlyFeeOptions } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { formatIsoDate, optionName, statusLabel } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { ApiError } from "@/lib/api/errors";
import { statusColor } from "@/lib/paymentStatus";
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

export function MonthlyFeesManager({ fees, lookups, defaultStudentId, canCreate, canUpdate, canDelete, search }: MonthlyFeesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(fees);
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

  const studentName = (fee: MonthlyFee) => optionName(lookups.students, fee.studentId);
  const label = (fee: MonthlyFee) => (defaultStudentId ? `${optionName(lookups.planTypes, fee.planTypeId)}, ${formatPeriod(fee.startDate, fee.endDate)}` : optionName(lookups.students, fee.studentId));
  const newHref = `/app/mensalidades/nova${defaultStudentId ? `?aluno=${defaultStudentId}` : ""}`;
  const editHref = (fee: MonthlyFee) => `/app/mensalidades/${fee.id}/editar${defaultStudentId ? `?voltar=/app/alunos/${defaultStudentId}` : ""}`;

  const drawerOptions = actionsFee
    ? [
        ...(canUpdate && actionsFee.status === "pending" ? [{ label: "Registrar pagamento", icon: CircleDollarSign, onSelect: () => void pay(actionsFee) }] : []),
        ...(canCreate && actionsFee.status !== "canceled" ? [{ label: "Gerar próxima mensalidade", icon: CalendarPlus, onSelect: () => void generateNext(actionsFee) }] : []),
        ...(canUpdate ? [{ label: "Editar mensalidade", icon: Pencil, onSelect: () => router.push(editHref(actionsFee)) }] : []),
        ...(canDelete ? [{ label: "Apagar mensalidade", icon: Trash2, destructive: true, onSelect: () => setFeeToDelete(actionsFee) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" data-tour="list-toolbar">
        {search}
        {defaultStudentId && <SectionTitle icon={Receipt} title="Histórico de mensalidades" />}
        {canCreate && (
          <Button asChild className="ml-auto h-10 w-full px-4 text-sm sm:w-auto">
            <Link href={newHref}>
              <Plus className="size-4" /> Incluir
            </Link>
          </Button>
        )}
      </div>

      {fees.length === 0 && (
        <div className="rounded-sm border bg-card" data-tour="list-items">
          <EmptyState icon={Banknote} title="Nenhuma mensalidade encontrada" />
        </div>
      )}

      {fees.length > 0 && (
        <div className="hidden overflow-hidden rounded-sm border bg-card md:block" data-tour="list-items">
          <Table>
            <TableHeader>
              <TableRow>
                {!defaultStudentId && <TableHead>Aluno</TableHead>}
                <TableHead>Plano</TableHead>
                <TableHead>Período</TableHead>
                <TableHead>Valor</TableHead>
                <TableHead>Situação</TableHead>
                <TableHead>Pago em</TableHead>
                <TableHead>Valor pago</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((fee) => (
                <TableRow key={fee.id}>
                  {!defaultStudentId && <TableCell className="max-w-xs truncate font-medium"><StudentLink students={lookups.students} studentId={fee.studentId} hasAvatar /></TableCell>}
                  <TableCell className={cn(defaultStudentId ? "font-medium" : "text-muted-foreground")}>
                    {optionName(lookups.planTypes, fee.planTypeId)}
                    {defaultStudentId && <span className="block text-xs font-normal text-muted-foreground">{optionName(lookups.paymentTypes, fee.paymentTypeId)}</span>}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatPeriod(fee.startDate, fee.endDate)}
                    <span className="block text-xs">Vence {formatIsoDate(fee.dueDate)}</span>
                  </TableCell>
                  <TableCell className={cn(defaultStudentId && "font-semibold tabular-nums")}>{formatBrl(fee.fullPayment - (fee.discountPayment ?? 0))}</TableCell>
                  <TableCell>
                    <Badge className={statusColor(fee)}>{statusLabel(fee)}</Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{fee.datePayment ? formatIsoDate(fee.datePayment) : "-"}</TableCell>
                  <TableCell>{fee.amountPaid === null ? "-" : formatBrl(fee.amountPaid)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      {canUpdate && fee.status === "pending" && (
                        <Button size="icon-sm" aria-label={`Registrar pagamento de ${studentName(fee)}`} onClick={() => void pay(fee)}>
                          <CircleDollarSign />
                        </Button>
                      )}
                      {canCreate && fee.status !== "canceled" && (
                        <Button variant="ghost" size="icon-sm" aria-label={`Gerar próxima mensalidade de ${studentName(fee)}`} onClick={() => void generateNext(fee)}>
                          <CalendarPlus />
                        </Button>
                      )}
                      {canUpdate && (
                        <Button asChild variant="ghost" size="icon-sm">
                          <Link href={editHref(fee)} aria-label={`Editar mensalidade de ${studentName(fee)}`}>
                            <Pencil />
                          </Link>
                        </Button>
                      )}
                      {canDelete && (
                        <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar mensalidade de ${studentName(fee)}`} onClick={() => setFeeToDelete(fee)}>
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

      {fees.length > 0 && (
        <div className="md:hidden" data-tour="list-items">
          <div className="flex flex-col gap-3">
            {visible.map((fee) => (
              <Card key={fee.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 truncate font-semibold">{defaultStudentId ? optionName(lookups.planTypes, fee.planTypeId) : <StudentLink students={lookups.students} studentId={fee.studentId} hasAvatar />}</div>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações da mensalidade de ${studentName(fee)}`} onClick={() => setActionsFee(fee)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    {!defaultStudentId && <CardStat label="Plano" value={optionName(lookups.planTypes, fee.planTypeId)} />}
                    <CardStat label="Forma de pagamento" value={optionName(lookups.paymentTypes, fee.paymentTypeId)} />
                    <CardStat label="Início" value={formatIsoDate(fee.startDate)} />
                    <CardStat label="Fim" value={formatIsoDate(fee.endDate)} />
                    <CardStat label="Valor" value={formatBrl(fee.fullPayment - (fee.discountPayment ?? 0))} />
                    <CardStat label="Situação" value={<Badge className={statusColor(fee)}>{statusLabel(fee)}</Badge>} />
                    <CardStat label="Vencimento" value={formatIsoDate(fee.dueDate)} />
                    {fee.status === "paid" && <CardStat label="Pago em" value={fee.datePayment ? formatIsoDate(fee.datePayment) : "-"} />}
                    {fee.status === "paid" && <CardStat label="Valor pago" value={fee.amountPaid === null ? "-" : formatBrl(fee.amountPaid)} />}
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

      <ActionsDrawer title={actionsFee ? label(actionsFee) : null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsFee(null)} />

      <DeleteDialog
        name={feeToDelete ? label(feeToDelete) : null}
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
