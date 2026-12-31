"use client";

import { Download, EllipsisVertical, Pencil, Plus, Dumbbell, Trash2 } from "lucide-react";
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
import { ExerciseMedia } from "@/features/exercise/components/ExerciseMedia";
import { ExerciseFormDialog } from "@/features/exercise/components/ExerciseFormDialog";
import { ImportCatalogDialog } from "@/features/exercise/components/ImportCatalogDialog";
import { exerciseService } from "@/features/exercise/services/exerciseService";
import type { Exercise, Option } from "@/features/exercise/types/exerciseTypes";
import { optionName } from "@/features/exercise/utils/exerciseDisplay";

interface ExercisesManagerProps {
  exercises: Exercise[];
  muscleGroups: Option[];
  equipmentTypes: Option[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  canImport: boolean;
  suggestImport: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; exercise: Exercise };

export function ExercisesManager({ exercises, muscleGroups, equipmentTypes, canCreate, canUpdate, canDelete, canImport, suggestImport, search }: ExercisesManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(exercises);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [exerciseToDelete, setExerciseToDelete] = useState<Exercise | null>(null);
  const [actionsExercise, setActionsExercise] = useState<Exercise | null>(null);

  const [importOpen, setImportOpen] = useState(canImport && suggestImport);

  const drawerOptions = actionsExercise
    ? [
        ...(canUpdate ? [{ label: "Editar exercício", icon: Pencil, onSelect: () => open({ kind: "edit", exercise: actionsExercise }) }] : []),
        ...(canDelete ? [{ label: "Apagar exercício", icon: Trash2, destructive: true, onSelect: () => setExerciseToDelete(actionsExercise) }] : []),
      ]
    : [];

  function open(state: DialogState): void {
    setDialogKey((current) => current + 1);
    setDialog(state);
  }

  function closeImport(): void {
    setImportOpen(false);
    if (suggestImport) router.replace("/app/exercicios");
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {search}
        {canImport && (
          <Button variant="outline" className="ml-auto h-10 w-full px-4 text-sm sm:w-auto" onClick={() => setImportOpen(true)}>
            <Download className="size-4" /> Importar catálogo
          </Button>
        )}
        {canCreate && (
          <Button className={canImport ? "h-10 w-full px-4 text-sm sm:w-auto" : "ml-auto h-10 w-full px-4 text-sm sm:w-auto"} onClick={() => open({ kind: "create" })}>
            <Plus className="size-4" /> Incluir
          </Button>
        )}
      </div>

      {exercises.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={Dumbbell} title="Nenhum exercício encontrado" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Grupo muscular</TableHead>
              <TableHead>Equipamento</TableHead>
              <TableHead>Ativo</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((exercise) => (
              <TableRow key={exercise.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <ExerciseMedia name={exercise.name} imagePath={exercise.imagePath} gifPath={exercise.gifPath} />
                    {exercise.name}
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground">{optionName(muscleGroups, exercise.muscleGroupId)}</TableCell>
                <TableCell className="text-muted-foreground">{optionName(equipmentTypes, exercise.equipmentTypeId)}</TableCell>
                <TableCell>
                  <Badge variant={exercise.isActive ? "default" : "secondary"}>{exercise.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ${exercise.name}`} onClick={() => open({ kind: "edit", exercise })}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${exercise.name}`} onClick={() => setExerciseToDelete(exercise)}>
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

      {exercises.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((exercise) => (
              <Card key={exercise.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <ExerciseMedia name={exercise.name} imagePath={exercise.imagePath} gifPath={exercise.gifPath} />
                      <p className="min-w-0 truncate font-semibold">{exercise.name}</p>
                    </div>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${exercise.name}`} onClick={() => setActionsExercise(exercise)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Grupo muscular" value={optionName(muscleGroups, exercise.muscleGroupId)} />
                    <CardStat label="Equipamento" value={optionName(equipmentTypes, exercise.equipmentTypeId)} />
                    <CardStat label="Ativo" value={exercise.isActive ? "Sim" : "Não"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      {exercises.length > 0 && (
        <p className="text-xs text-muted-foreground">
          As imagens padrão são adaptadas de{" "}
          <a href="https://github.com/laurentwu/open-exercises-dataset" target="_blank" rel="noreferrer" className="underline">
            Open Exercises Dataset
          </a>
          , de Laurent Wu, sob licença{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline">
            CC BY 4.0
          </a>
          , e de outras fontes abertas.{" "}
          <a href="/exercises/CREDITS.md" target="_blank" rel="noreferrer" className="underline">
            Ver créditos
          </a>
          .
        </p>
      )}

      <ActionsDrawer title={actionsExercise?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsExercise(null)} />

      {dialog && <ExerciseFormDialog key={dialogKey} exercise={dialog.kind === "edit" ? dialog.exercise : null} muscleGroups={muscleGroups} equipmentTypes={equipmentTypes} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <ImportCatalogDialog open={importOpen} onImported={() => router.refresh()} onClose={closeImport} />

      <DeleteDialog
        name={exerciseToDelete?.name ?? null}
        title="Apagar exercício"
        description="Esta ação não pode ser desfeita."
        warning="Para só tirar de uso, desative o exercício em vez de apagar."
        successMessage="Exercício apagado."
        errorMessage="Não foi possível apagar o exercício."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (exerciseToDelete) await exerciseService.remove(exerciseToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setExerciseToDelete(null)}
      />
    </div>
  );
}
