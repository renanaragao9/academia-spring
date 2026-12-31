"use client";

import { EllipsisVertical, Pencil, Plus, ListChecks, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { ActionsDrawer } from "@/components/ActionsDrawer";
import { CardStat, CardStatGrid } from "@/components/CardStat";
import { DeleteDialog } from "@/components/DeleteDialog";
import { EmptyState } from "@/components/EmptyState";
import { formatBrl } from "@/lib/numbers";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useInfiniteSlice } from "@/lib/useInfiniteSlice";
import { PlanTypeFormDialog } from "@/features/plan-type/components/PlanTypeFormDialog";
import { planTypeService } from "@/features/plan-type/services/planTypeService";
import type { PlanType } from "@/features/plan-type/types/planTypeTypes";

interface PlanTypesManagerProps {
  planTypes: PlanType[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; planType: PlanType };

export function PlanTypesManager({ planTypes, canCreate, canUpdate, canDelete, search }: PlanTypesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(planTypes);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [planTypeToDelete, setPlanTypeToDelete] = useState<PlanType | null>(null);
  const [actionsPlanType, setActionsPlanType] = useState<PlanType | null>(null);

  const drawerOptions = actionsPlanType
    ? [
        ...(canUpdate ? [{ label: "Editar plano", icon: Pencil, onSelect: () => open({ kind: "edit", planType: actionsPlanType }) }] : []),
        ...(canDelete ? [{ label: "Apagar plano", icon: Trash2, destructive: true, onSelect: () => setPlanTypeToDelete(actionsPlanType) }] : []),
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

      {planTypes.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={ListChecks} title="Nenhum plano encontrado" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Descrição</TableHead>
              <TableHead>Valor</TableHead>
              <TableHead>Duração</TableHead>
              <TableHead>Ativo</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((planType) => (
              <TableRow key={planType.id}>
                <TableCell className="font-medium">{planType.name}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{planType.description ?? "-"}</TableCell>
                <TableCell className="text-muted-foreground">{formatBrl(planType.amountBase) || "-"}</TableCell>
                <TableCell className="text-muted-foreground">{planType.periodDays === null ? "-" : `${planType.periodDays} dias`}</TableCell>
                <TableCell>
                  <Badge variant={planType.isActive ? "default" : "secondary"}>{planType.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ${planType.name}`} onClick={() => open({ kind: "edit", planType })}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${planType.name}`} onClick={() => setPlanTypeToDelete(planType)}>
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

      {planTypes.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((planType) => (
              <Card key={planType.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{planType.name}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${planType.name}`} onClick={() => setActionsPlanType(planType)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Valor" value={formatBrl(planType.amountBase) || "-"} />
                    <CardStat label="Duração" value={planType.periodDays === null ? "-" : `${planType.periodDays} dias`} />
                    <CardStat label="Ativo" value={planType.isActive ? "Sim" : "Não"} />
                    <CardStat label="Descrição" value={planType.description ?? "-"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsPlanType?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsPlanType(null)} />

      {dialog && <PlanTypeFormDialog key={dialogKey} planType={dialog.kind === "edit" ? dialog.planType : null} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={planTypeToDelete?.name ?? null}
        title="Apagar plano"
        description="Esta ação não pode ser desfeita."
        warning="Para só tirar de uso, desative o plano em vez de apagar."
        successMessage="Plano apagado."
        errorMessage="Não foi possível apagar o plano."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (planTypeToDelete) await planTypeService.remove(planTypeToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setPlanTypeToDelete(null)}
      />
    </div>
  );
}
