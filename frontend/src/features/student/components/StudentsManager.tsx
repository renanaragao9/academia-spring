"use client";

import { Users, EllipsisVertical, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { ActionsDrawer } from "@/components/ActionsDrawer";
import { CardStat, CardStatGrid } from "@/components/CardStat";
import { DeleteDialog } from "@/components/DeleteDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useInfiniteSlice } from "@/lib/useInfiniteSlice";
import { StudentFormDialog } from "@/features/student/components/StudentFormDialog";
import { studentService } from "@/features/student/services/studentService";
import type { Student } from "@/features/student/types/studentTypes";
import { formatStudentDate } from "@/features/student/utils/studentDisplay";

interface StudentsManagerProps {
  students: Student[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

type DialogState = { kind: "create" } | { kind: "edit"; student: Student };

export function StudentsManager({ students, canCreate, canUpdate, canDelete, search }: StudentsManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(students);
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [dialogKey, setDialogKey] = useState(0);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [actionsStudent, setActionsStudent] = useState<Student | null>(null);

  const drawerOptions = actionsStudent
    ? [
        ...(canUpdate ? [{ label: "Editar aluno", icon: Pencil, onSelect: () => open({ kind: "edit", student: actionsStudent }) }] : []),
        ...(canDelete ? [{ label: "Apagar aluno", icon: Trash2, destructive: true, onSelect: () => setStudentToDelete(actionsStudent) }] : []),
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
          <Button className="ml-auto h-10 px-4 text-sm" onClick={() => open({ kind: "create" })}>
            <Plus className="size-4" /> Incluir
          </Button>
        )}
      </div>

      {students.length === 0 && (
        <div className="rounded-sm border bg-card">
          <EmptyState icon={Users} title="Nenhum aluno encontrado" />
        </div>
      )}

      <div className="hidden overflow-hidden rounded-sm border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>Código</TableHead>
              <TableHead>Contato</TableHead>
              <TableHead>Entrada</TableHead>
              <TableHead>Ativo</TableHead>
              <TableHead className="w-24" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {visible.map((student) => (
              <TableRow key={student.id}>
                <TableCell className="font-medium">{student.name}</TableCell>
                <TableCell className="text-muted-foreground">{student.code}</TableCell>
                <TableCell className="text-muted-foreground">{student.phone ?? student.email ?? "-"}</TableCell>
                <TableCell className="text-muted-foreground">{formatStudentDate(student.entryDate)}</TableCell>
                <TableCell>
                  <Badge variant={student.isActive ? "default" : "secondary"}>{student.isActive ? "Sim" : "Não"}</Badge>
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-1">
                    {canUpdate && (
                      <Button variant="ghost" size="icon-sm" aria-label={`Editar ${student.name}`} onClick={() => open({ kind: "edit", student })}>
                        <Pencil />
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="ghost" size="icon-sm" className="text-destructive hover:text-destructive" aria-label={`Apagar ${student.name}`} onClick={() => setStudentToDelete(student)}>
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

      {students.length > 0 && (
        <div className="md:hidden">
          <div className="flex flex-col gap-3">
            {visible.map((student) => (
              <Card key={student.id} className="rounded-sm">
                <CardContent className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 truncate font-semibold">{student.name}</p>
                    {(canUpdate || canDelete) && (
                      <Button variant="ghost" size="icon" className="-mr-2 -mt-2" aria-label={`Ações de ${student.name}`} onClick={() => setActionsStudent(student)}>
                        <EllipsisVertical />
                      </Button>
                    )}
                  </div>
                  <CardStatGrid>
                    <CardStat label="Ativo" value={<Badge variant={student.isActive ? "default" : "secondary"}>{student.isActive ? "Sim" : "Não"}</Badge>} />
                    <CardStat label="Código" value={student.code} />
                    <CardStat label="Contato" value={student.phone ?? student.email ?? "-"} />
                    <CardStat label="Entrada" value={formatStudentDate(student.entryDate)} />
                  </CardStatGrid>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsStudent?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsStudent(null)} />

      {dialog && <StudentFormDialog key={dialogKey} student={dialog.kind === "edit" ? dialog.student : null} onOpenChange={(isOpen) => !isOpen && setDialog(null)} />}

      <DeleteDialog
        name={studentToDelete?.name ?? null}
        title="Apagar aluno"
        description="Esta ação não pode ser desfeita."
        warning="O aluno some das listas, mas fichas, avaliações e mensalidades dele continuam guardadas. Para só suspender o acesso, desative o aluno."
        successMessage="Aluno apagado."
        errorMessage="Não foi possível apagar o aluno."
        confirmLabel="Apagar"
        onConfirm={async () => {
          if (studentToDelete) await studentService.remove(studentToDelete.id);
        }}
        onDeleted={() => router.refresh()}
        onOpenChange={(isOpen) => !isOpen && setStudentToDelete(null)}
      />
    </div>
  );
}
