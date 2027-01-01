"use client";

import { ClipboardList, EllipsisVertical, Eye, FilePen, Pencil, Plus, Trash2 } from "lucide-react";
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
import { trainingSheetService } from "@/features/training-sheet/services/trainingSheetService";
import type { SheetDraft, SheetSummary, TrainingSheet, TrainingSheetOptions } from "@/features/training-sheet/types/trainingSheetTypes";
import { formatIsoDate, optionName } from "@/features/training-sheet/utils/trainingSheetDisplay";

interface TrainingSheetsManagerProps {
  sheets: TrainingSheet[];
  drafts: SheetDraft[];
  lookups: TrainingSheetOptions;
  defaultStudentId?: number;
  summaries?: Record<number, SheetSummary>;
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

export function TrainingSheetsManager({ sheets, drafts: allDrafts, lookups, defaultStudentId, summaries, canCreate, canUpdate, canDelete, search }: TrainingSheetsManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(sheets);
  const [sheetToDelete, setSheetToDelete] = useState<TrainingSheet | null>(null);
  const [actionsSheet, setActionsSheet] = useState<TrainingSheet | null>(null);
  const drafts = defaultStudentId ? allDrafts.filter((draft) => draft.studentId === defaultStudentId) : allDrafts;

  async function discard(draft: SheetDraft): Promise<void> {
    try {
      await trainingSheetService.removeDraft(draft.id);
      router.refresh();
    } catch {
      toast.error("Não foi possível descartar o rascunho.");
    }
  }

  const label = (sheet: TrainingSheet) => sheet.name;
  const studentName = (sheet: TrainingSheet) => optionName(lookups.students, sheet.studentId);
  const backParam = defaultStudentId ? `?voltar=/app/alunos/${defaultStudentId}` : "";
  const newHref = `/app/fichas/nova${defaultStudentId ? `?aluno=${defaultStudentId}` : ""}`;
  const draftHref = (draft: SheetDraft) => `/app/fichas/nova?rascunho=${draft.id}${defaultStudentId ? `&aluno=${defaultStudentId}` : ""}`;
  const editHref = (sheet: TrainingSheet) => `/app/fichas/${sheet.id}/editar${backParam}`;

  const viewHref = (sheet: TrainingSheet) => `/app/fichas/${sheet.id}${backParam}`;

  const drawerOptions = actionsSheet
    ? [
        { label: "Ver ficha", icon: Eye, onSelect: () => router.push(viewHref(actionsSheet)) },
        ...(canUpdate ? [{ label: "Editar ficha", icon: Pencil, onSelect: () => router.push(editHref(actionsSheet)) }] : []),
        ...(canDelete ? [{ label: "Apagar ficha", icon: Trash2, destructive: true, onSelect: () => setSheetToDelete(actionsSheet) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" data-tour="list-toolbar">
        {search}
        {defaultStudentId && <SectionTitle icon={ClipboardList} title="Fichas de treino" />}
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

      {sheets.length === 0 && drafts.length === 0 && (
        <div className="rounded-sm border bg-card" data-tour="list-items">
          <EmptyState icon={ClipboardList} title="Nenhuma ficha encontrada" />
        </div>
      )}

      {sheets.length > 0 && (
        <div className="hidden overflow-hidden rounded-sm border bg-card md:block" data-tour="list-items">
          <Table>
            <TableHeader>
              <TableRow>
                {!defaultStudentId && <TableHead>Aluno</TableHead>}
                <TableHead>Ficha</TableHead>
                {summaries && <TableHead>Treinos</TableHead>}
                <TableHead>Período</TableHead>
                <TableHead>Ativa</TableHead>
                <TableHead className="w-24" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((sheet) => (
                <TableRow key={sheet.id}>
                  {!defaultStudentId && <TableCell className="font-medium"><StudentLink students={lookups.students} studentId={sheet.studentId} hasAvatar /></TableCell>}
                  <TableCell className={cn("max-w-xs truncate", defaultStudentId && "font-medium")}>
                    <Link href={viewHref(sheet)} className="text-brand hover:underline">
                      {sheet.name}
                    </Link>
                  </TableCell>
                  {summaries && (
                    <TableCell className="whitespace-normal">
                      <ChipList chips={summaries[sheet.id]?.trainings ?? []} label="Treinos" empty="Nenhum treino" />
                    </TableCell>
                  )}
                  <TableCell className="text-muted-foreground">
                    {formatPeriod(sheet.startDate, sheet.endDate)}
                    {summaries?.[sheet.id]?.deadline && <span className="block text-xs">{summaries[sheet.id].deadline}</span>}
                  </TableCell>
                  <TableCell>
                    <Badge variant={sheet.isActive ? "default" : "secondary"}>{sheet.isActive ? "Sim" : "Não"}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button asChild variant="ghost" size="icon-sm">
                        <Link href={viewHref(sheet)} aria-label={`Ver ficha de ${studentName(sheet)}`}>
                          <Eye />
                        </Link>
                      </Button>
                      {canUpdate && (
                        <Button asChild variant="ghost" size="icon-sm">
                          <Link href={editHref(sheet)} aria-label={`Editar ficha de ${studentName(sheet)}`}>
                            <Pencil />
                          </Link>
                        </Button>
                      )}
                      {canDelete && (
                        <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ficha de ${studentName(sheet)}`} onClick={() => setSheetToDelete(sheet)}>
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

      {sheets.length > 0 && (
        <div className="md:hidden" data-tour="list-items">
          <div className="flex flex-col gap-3">
            {visible.map((sheet) => (
              <Card key={sheet.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 truncate font-semibold">{defaultStudentId ? <Link href={viewHref(sheet)} className="text-brand hover:underline">{sheet.name}</Link> : <StudentLink students={lookups.students} studentId={sheet.studentId} hasAvatar />}</div>
                    <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações da ficha de ${studentName(sheet)}`} onClick={() => setActionsSheet(sheet)}>
                      <EllipsisVertical />
                    </Button>
                  </div>
                  {summaries && <ChipList chips={summaries[sheet.id]?.trainings ?? []} label="Treinos" empty="Nenhum treino" />}
                  <CardStatGrid>
                    {!defaultStudentId && <CardStat label="Ficha" value={sheet.name} />}
                    <CardStat label="Início" value={formatIsoDate(sheet.startDate)} />
                    <CardStat label="Fim" value={formatIsoDate(sheet.endDate)} />
                    <CardStat label="Ativa" value={sheet.isActive ? "Sim" : "Não"} />
                    {summaries?.[sheet.id]?.deadline && <CardStat label="Prazo" value={summaries[sheet.id].deadline} />}
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsSheet ? label(actionsSheet) : null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsSheet(null)} />

      <DeleteDialog
        name={sheetToDelete ? label(sheetToDelete) : null}
        title="Apagar ficha"
        description="Esta ação não pode ser desfeita."
        warning="Os treinos e exercícios desta ficha também deixam de aparecer."
        successMessage="Ficha apagada."
        errorMessage="Não foi possível apagar a ficha."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (sheetToDelete) await trainingSheetService.remove(sheetToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setSheetToDelete(null)}
      />
    </div>
  );
}
