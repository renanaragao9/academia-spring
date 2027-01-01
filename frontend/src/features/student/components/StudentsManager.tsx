"use client";

import { CalendarDays, CircleCheck, CircleX, EllipsisVertical, Eye, Hash, KeyRound, Mail, Pencil, Phone, Plus, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";

import { ActionsDrawer } from "@/components/ActionsDrawer";
import { DeleteDialog } from "@/components/DeleteDialog";
import { PhotoZoom } from "@/components/PhotoZoom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/EmptyState";
import { useInfiniteSlice } from "@/lib/useInfiniteSlice";
import { studentService } from "@/features/student/services/studentService";
import { ResetPasswordDialog } from "@/features/student/components/ResetPasswordDialog";
import { StudentAvatar } from "@/features/student/components/StudentAvatar";
import type { Student } from "@/features/student/types/studentTypes";
import { formatStudentDate } from "@/features/student/utils/studentDisplay";

interface StudentsManagerProps {
  students: Student[];
  canCreate: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  search?: ReactNode;
}

export function StudentsManager({ students, canCreate, canUpdate, canDelete, search }: StudentsManagerProps) {
  const router = useRouter();
  const { visible, sentinelRef } = useInfiniteSlice(students);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);
  const [studentToReset, setStudentToReset] = useState<Student | null>(null);
  const [actionsStudent, setActionsStudent] = useState<Student | null>(null);

  const editHref = (student: Student) => `/app/alunos/${student.id}/editar`;

  const drawerOptions = actionsStudent
    ? [
        ...(canUpdate ? [{ label: "Editar aluno", icon: Pencil, onSelect: () => router.push(editHref(actionsStudent)) }] : []),
        ...(canUpdate && actionsStudent.email ? [{ label: "Redefinir senha", icon: KeyRound, onSelect: () => setStudentToReset(actionsStudent) }] : []),
        ...(canDelete ? [{ label: "Apagar aluno", icon: Trash2, destructive: true, onSelect: () => setStudentToDelete(actionsStudent) }] : []),
      ]
    : [];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3" data-tour="list-toolbar">
        {search}
        {canCreate && (
          <Button asChild className="ml-auto h-10 w-full px-4 text-sm sm:w-auto">
            <Link href="/app/alunos/novo">
              <Plus className="size-4" /> Incluir
            </Link>
          </Button>
        )}
      </div>

      {students.length === 0 && (
        <div className="rounded-sm border bg-card" data-tour="list-items">
          <EmptyState icon={Users} title="Nenhum aluno encontrado" />
        </div>
      )}

      {students.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" data-tour="list-items">
          {visible.map((student) => (
            <Card key={student.id} className="group relative rounded-lg transition-colors hover:border-brand">
              <CardContent className="flex flex-col items-center gap-3 text-center">
                <PhotoZoom name={student.name} imagePath={student.imagePath}>
                  <StudentAvatar name={student.name} imagePath={student.imagePath} className="size-20 text-2xl ring-4 ring-brand/20" />
                </PhotoZoom>
                <div className="flex w-full min-w-0 flex-col items-center gap-1">
                  <Link href={`/app/alunos/${student.id}`} className="w-full truncate text-lg font-semibold after:absolute after:inset-0 after:content-['']">
                    {student.name}
                  </Link>
                  <span className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Hash className="size-3.5" aria-hidden="true" /> Código {student.code}
                  </span>
                  <Badge variant={student.isActive ? "default" : "secondary"} className="gap-1">
                    {student.isActive ? <CircleCheck aria-hidden="true" /> : <CircleX aria-hidden="true" />}
                    {student.isActive ? "Ativo" : "Inativo"}
                  </Badge>
                </div>
                <ul className="flex w-full flex-col gap-2 border-t pt-3 text-left text-sm">
                  {[
                    { icon: Phone, label: "Telefone", value: student.phone ?? "-" },
                    { icon: Mail, label: "E-mail", value: student.email ?? "-" },
                    { icon: CalendarDays, label: "Aluno desde", value: formatStudentDate(student.entryDate) },
                  ].map(({ icon: Icon, label, value }) => (
                    <li key={label} className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand/15 text-brand">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="text-xs text-muted-foreground">{label}</span>
                        <span className="truncate">{value}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                {(canUpdate || canDelete) && (
                  <div className="relative z-10 hidden w-full gap-2 md:flex">
                    {canUpdate && (
                      <Button asChild variant="outline" size="sm" className="flex-1">
                        <Link href={editHref(student)}>
                          <Pencil /> Editar
                        </Link>
                      </Button>
                    )}
                    {canDelete && (
                      <Button variant="outline" size="sm" className="flex-1 text-destructive hover:text-destructive" onClick={() => setStudentToDelete(student)}>
                        <Trash2 /> Apagar
                      </Button>
                    )}
                    {canUpdate && student.email && (
                      <Button variant="outline" size="icon" className="size-9" aria-label={`Redefinir senha de ${student.name}`} onClick={() => setStudentToReset(student)}>
                        <KeyRound className="size-4" />
                      </Button>
                    )}
                  </div>
                )}
                <Button asChild className="relative z-10 h-11 w-full text-base">
                  <Link href={`/app/alunos/${student.id}`}>
                    <Eye /> Detalhes
                  </Link>
                </Button>
              </CardContent>
              {(canUpdate || canDelete) && (
                <Button variant="ghost" size="icon" className="absolute right-2 top-2 z-10 md:hidden" aria-label={`Ações de ${student.name}`} onClick={() => setActionsStudent(student)}>
                  <EllipsisVertical />
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}

      <div ref={sentinelRef} />

      <ActionsDrawer title={actionsStudent?.name ?? null} options={drawerOptions} onOpenChange={(isOpen) => !isOpen && setActionsStudent(null)} />

      <ResetPasswordDialog student={studentToReset} onClose={() => setStudentToReset(null)} />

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
