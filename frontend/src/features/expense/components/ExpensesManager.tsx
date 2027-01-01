"use client";

import { EllipsisVertical, Pencil, Plus, Receipt, Trash2 } from "lucide-react";
import Link from "next/link";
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
import { expenseService } from "@/features/expense/services/expenseService";
import type { Expense, Option } from "@/features/expense/types/expenseTypes";
import { expenseStatus, formatIsoDate, kindLabel, optionName } from "@/features/expense/utils/expenseDisplay";
import { formatBrl } from "@/lib/numbers";
import { statusColor } from "@/lib/paymentStatus";

interface ExpensesManagerProps {
  expenses: Expense[];
  expenseTypes: Option[];
  today: string;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

export function ExpensesManager({ expenses, expenseTypes, today, canCreate, canUpdate, canDelete, search }: ExpensesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(expenses);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const [actionsExpense, setActionsExpense] = useState<Expense | null>(null);

  const label = (expense: Expense) => expense.description || optionName(expenseTypes, expense.expenseTypeId);
  const editHref = (expense: Expense) => `/app/despesas/${expense.id}/editar`;

  function statusBadge(expense: Expense): ReactNode {
    const status = expenseStatus(expense, today);
    return <Badge className={statusColor(status)}>{status.label}</Badge>;
  }

  const drawerOptions = actionsExpense
    ? [
        ...(canUpdate ? [{ label: "Editar despesa", icon: Pencil, onSelect: () => router.push(editHref(actionsExpense)) }] : []),
        ...(canDelete ? [{ label: "Apagar despesa", icon: Trash2, destructive: true, onSelect: () => setExpenseToDelete(actionsExpense) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" data-tour="list-toolbar">
        {search}
        {canCreate && (
          <Button asChild className="ml-auto h-10 w-full px-4 text-sm sm:w-auto">
            <Link href="/app/despesas/nova">
              <Plus className="size-4" /> Incluir
            </Link>
          </Button>
        )}
      </div>

      {expenses.length === 0 && (
        <div className="rounded-sm border bg-card" data-tour="list-items">
          <EmptyState icon={Receipt} title="Nenhuma despesa encontrada" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block" data-tour="list-items">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Descrição</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead>Vencimento</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Situação</TableHead>
              <TableHead>Pago em</TableHead>
              <TableHead>Valor pago</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((expense) => (
              <TableRow key={expense.id}>
                <TableCell className="max-w-xs truncate font-medium">{expense.description ?? "-"}</TableCell>
                <TableCell className="text-muted-foreground">{optionName(expenseTypes, expense.expenseTypeId)}</TableCell>
                <TableCell className="text-muted-foreground">{formatIsoDate(expense.dateMaturity)}</TableCell>
                <TableCell>{formatBrl(expense.totalAmount)}</TableCell>
                <TableCell>{statusBadge(expense)}</TableCell>
                <TableCell className="text-muted-foreground">{expense.datePayment ? formatIsoDate(expense.datePayment) : "-"}</TableCell>
                <TableCell>{expense.amountPaid === null ? "-" : formatBrl(expense.amountPaid)}</TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button asChild variant="ghost" size="icon-sm">
                        <Link href={editHref(expense)} aria-label={`Editar despesa ${label(expense)}`}>
                          <Pencil />
                        </Link>
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar despesa ${label(expense)}`} onClick={() => setExpenseToDelete(expense)}>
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

      {expenses.length > 0 && (
        <div className="md:hidden" data-tour="list-items">
          <div className="flex flex-col gap-3">
            {visible.map((expense) => (
              <Card key={expense.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{expense.description ?? optionName(expenseTypes, expense.expenseTypeId)}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações da despesa ${label(expense)}`} onClick={() => setActionsExpense(expense)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Tipo" value={optionName(expenseTypes, expense.expenseTypeId)} />
                    <CardStat label="Natureza" value={kindLabel(expense.type)} />
                    <CardStat label="Vencimento" value={formatIsoDate(expense.dateMaturity)} />
                    <CardStat label="Valor" value={formatBrl(expense.totalAmount)} />
                    <CardStat label="Situação" value={statusBadge(expense)} />
                    {expense.status === "paid" && <CardStat label="Pago em" value={expense.datePayment ? formatIsoDate(expense.datePayment) : "-"} />}
                    {expense.status === "paid" && <CardStat label="Valor pago" value={expense.amountPaid === null ? "-" : formatBrl(expense.amountPaid)} />}
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsExpense ? label(actionsExpense) : null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsExpense(null)} />

      <DeleteDialog
        name={expenseToDelete ? label(expenseToDelete) : null}
        title="Apagar despesa"
        description="Esta ação não pode ser desfeita."
        warning="Para manter o histórico, prefira marcar a despesa como cancelada."
        successMessage="Despesa apagada."
        errorMessage="Não foi possível apagar a despesa."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (expenseToDelete) await expenseService.remove(expenseToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setExpenseToDelete(null)}
      />
    </div>
  );
}
