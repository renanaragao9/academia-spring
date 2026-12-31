"use client";

import { Activity, EllipsisVertical, Pencil, Plus, Trash2 } from "lucide-react";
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
import { AssessmentFormDialog } from "@/features/assessment/components/AssessmentFormDialog";
import { assessmentService } from "@/features/assessment/services/assessmentService";
import type { Assessment, AssessmentOptions, FullAssessment } from "@/features/assessment/types/assessmentTypes";
import { formatIsoDate, optionName } from "@/features/assessment/utils/assessmentDisplay";
import { ApiError } from "@/lib/api/errors";

interface AssessmentsManagerProps {
  assessments: Assessment[];
  lookups: AssessmentOptions;
  defaultStudentId?: number;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; full: FullAssessment };

export function AssessmentsManager({ assessments, lookups, defaultStudentId, canCreate, canUpdate, canDelete, search }: AssessmentsManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(assessments);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] = useState<Assessment | null>(null);
  const [actionsAssessment, setActionsAssessment] = useState<Assessment | null>(null);

  const label = (assessment: Assessment) => assessment.name ?? optionName(lookups.students, assessment.studentId);

  function open(state: DialogState): void {
    setDialogKey((current) => current + 1);
    setDialog(state);
  }

  async function openEdit(assessment: Assessment): Promise<void> {
    setIsLoading(true);
    try {
      open({ kind: "edit", full: await assessmentService.full(assessment.id) });
    } catch (caught) {
      toast.error(caught instanceof ApiError ? caught.message : "Não foi possível carregar a avaliação.");
    } finally {
      setIsLoading(false);
    }
  }

  const drawerOptions = actionsAssessment
    ? [
        ...(canUpdate ? [{ label: "Editar avaliação", icon: Pencil, onSelect: () => void openEdit(actionsAssessment) }] : []),
        ...(canDelete ? [{ label: "Apagar avaliação", icon: Trash2, destructive: true, onSelect: () => setAssessmentToDelete(actionsAssessment) }] : []),
      ]
    : [];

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

      {assessments.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={Activity} title="Nenhuma avaliação encontrada" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              {!defaultStudentId && <TableHead>Aluno</TableHead>}
              <TableHead>Nome</TableHead>
              <TableHead>Período</TableHead>
              <TableHead>Ativa</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((assessment) => (
              <TableRow key={assessment.id}>
                {!defaultStudentId && <TableCell className="font-medium">{optionName(lookups.students, assessment.studentId)}</TableCell>}
                <TableCell className="max-w-xs truncate text-muted-foreground">{assessment.name ?? "-"}</TableCell>
                <TableCell className="text-muted-foreground">
                  {formatIsoDate(assessment.startDate)} a {formatIsoDate(assessment.endDate)}
                </TableCell>
                <TableCell>
                  <Badge variant={assessment.isActive ? "default" : "secondary"}>{assessment.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar avaliação ${assessment.id}`} disabled={isLoading} onClick={() => void openEdit(assessment)}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar avaliação ${assessment.id}`} onClick={() => setAssessmentToDelete(assessment)}>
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

      {assessments.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((assessment) => (
              <Card key={assessment.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{optionName(lookups.students, assessment.studentId)}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações da avaliação ${assessment.id}`} onClick={() => setActionsAssessment(assessment)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Nome" value={assessment.name ?? "-"} />
                    <CardStat label="Início" value={formatIsoDate(assessment.startDate)} />
                    <CardStat label="Fim" value={formatIsoDate(assessment.endDate)} />
                    <CardStat label="Ativa" value={assessment.isActive ? "Sim" : "Não"} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsAssessment ? label(actionsAssessment) : null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsAssessment(null)} />

      {dialog && <AssessmentFormDialog key={dialogKey} defaultStudentId={defaultStudentId} full={dialog.kind === "edit" ? dialog.full : null} options={lookups} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={assessmentToDelete ? label(assessmentToDelete) : null}
        title="Apagar avaliação"
        description="Esta ação não pode ser desfeita."
        warning="As medidas desta avaliação também deixam de aparecer."
        successMessage="Avaliação apagada."
        errorMessage="Não foi possível apagar a avaliação."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (assessmentToDelete) await assessmentService.remove(assessmentToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setAssessmentToDelete(null)}
      />
    </div>
  );
}
