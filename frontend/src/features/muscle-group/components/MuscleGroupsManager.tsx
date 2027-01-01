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
import { muscleGroupService } from "@/features/muscle-group/services/muscleGroupService";
import type { MuscleGroup } from "@/features/muscle-group/types/muscleGroupTypes";

interface MuscleGroupsManagerProps {
  muscleGroups: MuscleGroup[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

export function MuscleGroupsManager({ muscleGroups, canCreate, canUpdate, canDelete, search }: MuscleGroupsManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(muscleGroups);
  const [muscleGroupToDelete, setMuscleGroupToDelete] = useState<MuscleGroup | null>(null);
  const [actionsMuscleGroup, setActionsMuscleGroup] = useState<MuscleGroup | null>(null);

  const editHref = (muscleGroup: MuscleGroup) => `/app/grupos-musculares/${muscleGroup.id}/editar`;

  const drawerOptions = actionsMuscleGroup
    ? [
        ...(canUpdate ? [{ label: "Editar grupo", icon: Pencil, onSelect: () => router.push(editHref(actionsMuscleGroup)) }] : []),
        ...(canDelete ? [{ label: "Apagar grupo", icon: Trash2, destructive: true, onSelect: () => setMuscleGroupToDelete(actionsMuscleGroup) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" data-tour="list-toolbar">
        {search}
        {canCreate && (
          <Button asChild className="ml-auto h-10 w-full px-4 text-sm sm:w-auto">
            <Link href="/app/grupos-musculares/novo">
              <Plus className="size-4" /> Incluir
            </Link>
          </Button>
        )}
      </div>

      {muscleGroups.length === 0 && (
        <div className="rounded-sm border bg-card" data-tour="list-items">
          <EmptyState icon={ListChecks} title="Nenhum grupo encontrado" />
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
                      <Button asChild variant="ghost" size="icon-sm">
                        <Link href={editHref(muscleGroup)} aria-label={`Editar ${muscleGroup.name}`}>
                          <Pencil />
                        </Link>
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
        <div className="md:hidden" data-tour="list-items">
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
