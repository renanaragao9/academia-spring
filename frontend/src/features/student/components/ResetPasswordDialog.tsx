"use client";

import { KeyRound } from "lucide-react";

import { DeleteDialog } from "@/components/DeleteDialog";
import { studentService } from "@/features/student/services/studentService";
import type { Student } from "@/features/student/types/studentTypes";

interface ResetPasswordDialogProps {
  student: Student | null;
  onClose: () => void;
}

export function ResetPasswordDialog({ student, onClose }: ResetPasswordDialogProps) {
  return (
    <DeleteDialog
      name={student?.name ?? null}
      title="Redefinir senha"
      description={`Uma senha temporária será enviada para ${student?.email ?? "o e-mail do aluno"}.`}
      warning="A senha atual deixa de valer, e o aluno precisa entrar de novo no app com a senha que receber."
      successMessage="Senha temporária enviada por e-mail."
      errorMessage="Não foi possível redefinir a senha."
      confirmLabel="Redefinir e enviar"
      icon={KeyRound}
      tone="neutral"
      onConfirm={async () => {
        if (student) await studentService.resetPassword(student.id);
      }}
      onDeleted={() => undefined}
      onOpenChange={(isOpen) => !isOpen && onClose()}
    />
  );
}
