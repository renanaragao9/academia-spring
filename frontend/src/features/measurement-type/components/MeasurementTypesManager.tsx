"use client";

import { EllipsisVertical, Pencil, Plus, ListChecks, Trash2 } from "lucide-react";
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
import { measurementTypeService } from "@/features/measurement-type/services/measurementTypeService";
import type { MeasurementType } from "@/features/measurement-type/types/measurementTypeTypes";

interface MeasurementTypesManagerProps {
  measurementTypes: MeasurementType[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

export function MeasurementTypesManager({ measurementTypes, canCreate, canUpdate, canDelete, search }: MeasurementTypesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(measurementTypes);
  const [measurementTypeToDelete, setMeasurementTypeToDelete] = useState<MeasurementType | null>(null);
  const [actionsMeasurementType, setActionsMeasurementType] = useState<MeasurementType | null>(null);

  const editHref = (measurementType: MeasurementType) => `/app/tipos-medida/${measurementType.id}/editar`;

  const drawerOptions = actionsMeasurementType
    ? [
        ...(canUpdate ? [{ label: "Editar tipo", icon: Pencil, onSelect: () => router.push(editHref(actionsMeasurementType)) }] : []),
        ...(canDelete ? [{ label: "Apagar tipo", icon: Trash2, destructive: true, onSelect: () => setMeasurementTypeToDelete(actionsMeasurementType) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" data-tour="list-toolbar">
        {search}
        {canCreate && (
          <Button asChild className="ml-auto h-10 w-full px-4 text-sm sm:w-auto">
            <Link href="/app/tipos-medida/novo">
              <Plus className="size-4" /> Incluir
            </Link>
          </Button>
        )}
      </div>

      {measurementTypes.length === 0 && (
        <div className="rounded-sm border bg-card" data-tour="list-items">
          <EmptyState icon={ListChecks} title="Nenhum tipo encontrado" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block" data-tour="list-items">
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
            {visible.map((measurementType) => (
              <TableRow key={measurementType.id}>
                <TableCell className="font-medium">{measurementType.name}</TableCell>
                <TableCell className="max-w-xs truncate text-muted-foreground">{measurementType.description ?? "-"}</TableCell>
                <TableCell>
                  <Badge variant={measurementType.isActive ? "default" : "secondary"}>{measurementType.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button asChild variant="ghost" size="icon-sm">
                        <Link href={editHref(measurementType)} aria-label={`Editar ${measurementType.name}`}>
                          <Pencil />
                        </Link>
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${measurementType.name}`} onClick={() => setMeasurementTypeToDelete(measurementType)}>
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

      {measurementTypes.length > 0 && (
        <div className="md:hidden" data-tour="list-items">
          <div className="flex flex-col gap-3">
            {visible.map((measurementType) => (
              <Card key={measurementType.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{measurementType.name}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${measurementType.name}`} onClick={() => setActionsMeasurementType(measurementType)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Ativo" value={measurementType.isActive ? "Sim" : "Não"} />
                    <CardStat label="Descrição" value={measurementType.description ?? "-"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsMeasurementType?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsMeasurementType(null)} />

      <DeleteDialog
        name={measurementTypeToDelete?.name ?? null}
        title="Apagar tipo"
        description="Esta ação não pode ser desfeita."
        warning="Para só tirar de uso, desative o tipo em vez de apagar."
        successMessage="Tipo apagado."
        errorMessage="Não foi possível apagar o tipo."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (measurementTypeToDelete) await measurementTypeService.remove(measurementTypeToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setMeasurementTypeToDelete(null)}
      />
    </div>
  );
}
