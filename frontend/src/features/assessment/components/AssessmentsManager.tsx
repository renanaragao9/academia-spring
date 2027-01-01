"use client";

import { Activity, EllipsisVertical, FilePen, Pencil, Plus, Trash2, Ruler } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { ActionsDrawer } from "@/components/ActionsDrawer";
import { CardStat, CardStatGrid } from "@/components/CardStat";
import { ChipList } from "@/components/ChipList";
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
import { StudentThumbnail } from "@/features/student/components/StudentThumbnail";
import { assessmentService } from "@/features/assessment/services/assessmentService";
import type { Assessment, AssessmentDraft, AssessmentOptions, MeasureValue } from "@/features/assessment/types/assessmentTypes";
import { formatIsoDate, optionName } from "@/features/assessment/utils/assessmentDisplay";

interface AssessmentsManagerProps {
  assessments: Assessment[];
  drafts: AssessmentDraft[];
  lookups: AssessmentOptions;
  defaultStudentId?: number;
  measures?: Record<number, MeasureValue[]>;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

export function AssessmentsManager({ assessments, drafts: allDrafts, lookups, defaultStudentId, measures, canCreate, canUpdate, canDelete, search }: AssessmentsManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(assessments);
  const [assessmentToDelete, setAssessmentToDelete] = useState<Assessment | null>(null);
  const [actionsAssessment, setActionsAssessment] = useState<Assessment | null>(null);

  const studentName = (assessment: Assessment) => optionName(lookups.students, assessment.studentId);
  const label = (assessment: Assessment) => assessment.name ?? optionName(lookups.students, assessment.studentId);

  const drafts = defaultStudentId ? allDrafts.filter((draft) => draft.studentId === defaultStudentId) : allDrafts;
  const newHref = `/app/avaliacoes/nova${defaultStudentId ? `?aluno=${defaultStudentId}` : ""}`;
  const draftHref = (draft: AssessmentDraft) => `/app/avaliacoes/nova?rascunho=${draft.id}${defaultStudentId ? `&aluno=${defaultStudentId}` : ""}`;
  const editHref = (assessment: Assessment) => `/app/avaliacoes/${assessment.id}/editar${defaultStudentId ? `?voltar=/app/alunos/${defaultStudentId}` : ""}`;

  async function discard(draft: AssessmentDraft): Promise<void> {
    try {
      await assessmentService.removeDraft(draft.id);
      router.refresh();
    } catch {
      toast.error("Não foi possível descartar o rascunho.");
    }
  }

  const drawerOptions = actionsAssessment
    ? [
        ...(canUpdate ? [{ label: "Editar avaliação", icon: Pencil, onSelect: () => router.push(editHref(actionsAssessment)) }] : []),
        ...(canDelete ? [{ label: "Apagar avaliação", icon: Trash2, destructive: true, onSelect: () => setAssessmentToDelete(actionsAssessment) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" data-tour="list-toolbar">
        {search}
        {defaultStudentId && <SectionTitle icon={Ruler} title="Avaliações realizadas" />}
        {canCreate && (
          <Button asChild className="ml-auto h-10 w-full px-4 text-sm sm:w-auto">
            <Link href={newHref}>
              <Plus className="size-4" /> Incluir
            </Link>
          </Button>
        )}
      </div>

      {drafts.length > 0 && (
        <section className="flex flex-col gap-2 rounded-sm border border-dashed p-4" data-tour="list-drafts">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <FilePen className="size-4 text-brand" aria-hidden="true" /> Rascunhos ({drafts.length})
          </h2>
          {drafts.map((draft) => (
            <div key={draft.id} className="flex flex-wrap items-center justify-between gap-2 rounded-sm bg-muted/30 px-3 py-2">
              <div className="flex min-w-0 items-center gap-3">
                <StudentThumbnail students={lookups.students} studentId={draft.studentId} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{draft.name || "Sem nome"}</p>
                  <p className="text-xs text-muted-foreground">
                    {draft.studentId ? <StudentLink students={lookups.students} studentId={draft.studentId} /> : "Sem aluno"} · salvo em {new Date(draft.updatedAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                <Button asChild size="sm">
                  <Link href={draftHref(draft)}>Continuar</Link>
                </Button>
                <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Descartar rascunho ${draft.name ?? ""}`} onClick={() => void discard(draft)}>
                  <Trash2 />
                </Button>
              </div>
            </div>
          ))}
        </section>
      )}

      {assessments.length === 0 && drafts.length === 0 && (
        <div className="rounded-sm border bg-card" data-tour="list-items">
          <EmptyState icon={Activity} title="Nenhuma avaliação encontrada" />
        </div>
      )}

      {assessments.length > 0 && (
        <div className="hidden overflow-hidden rounded-sm border bg-card md:block" data-tour="list-items">
          <Table>
            <TableHeader>
              <TableRow>
                {!defaultStudentId && <TableHead>Aluno</TableHead>}
                <TableHead>Nome</TableHead>
                {measures && <TableHead>Medidas</TableHead>}
                <TableHead>Período</TableHead>
                <TableHead>Ativa</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((assessment) => (
                <TableRow key={assessment.id}>
                  {!defaultStudentId && <TableCell className="font-medium"><StudentLink students={lookups.students} studentId={assessment.studentId} hasAvatar /></TableCell>}
                  <TableCell className={cn("max-w-xs truncate", defaultStudentId ? "font-medium" : "text-muted-foreground")}>{assessment.name ?? "-"}</TableCell>
                  {measures && (
                    <TableCell className="whitespace-normal">
                      <ChipList chips={measures[assessment.id] ?? []} label="Medidas" empty="Nenhuma medida" />
                    </TableCell>
                  )}
                  <TableCell className="text-muted-foreground">
                    {formatPeriod(assessment.startDate, assessment.endDate)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={assessment.isActive ? "default" : "secondary"}>{assessment.isActive ? "Sim" : "Não"}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      {canUpdate && (
                        <Button asChild variant="ghost" size="icon-sm">
                          <Link href={editHref(assessment)} aria-label={`Editar avaliação de ${studentName(assessment)}`}>
                            <Pencil />
                          </Link>
                        </Button>
                      )}
                      {canDelete && (
                        <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar avaliação de ${studentName(assessment)}`} onClick={() => setAssessmentToDelete(assessment)}>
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

      {assessments.length > 0 && (
        <div className="md:hidden" data-tour="list-items">
          <div className="flex flex-col gap-3">
            {visible.map((assessment) => (
              <Card key={assessment.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 truncate font-semibold">{defaultStudentId ? (assessment.name ?? "Avaliação") : <StudentLink students={lookups.students} studentId={assessment.studentId} hasAvatar />}</div>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações da avaliação de ${studentName(assessment)}`} onClick={() => setActionsAssessment(assessment)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  {measures && <ChipList chips={measures[assessment.id] ?? []} label="Medidas" empty="Nenhuma medida" />}
                  <CardStatGrid>
                    {!defaultStudentId && <CardStat label="Nome" value={assessment.name ?? "-"} />}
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
