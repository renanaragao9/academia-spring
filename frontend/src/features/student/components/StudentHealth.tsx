"use client";

import { Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { TextAreaField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { Button } from "@/components/ui/button";
import { HealthAlert } from "@/features/student/components/HealthAlert";
import { studentService } from "@/features/student/services/studentService";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";

interface StudentHealthProps {
  studentId: number;
  restrictions: string | null;
  canUpdate: boolean;
}

function HealthDialog({ studentId, restrictions, onClose }: { studentId: number; restrictions: string | null; onClose: () => void }) {
  const router = useRouter();
  const [value, setValue] = useState(restrictions ?? "");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);
    setIsSaving(true);
    try {
      await studentService.saveHealth(studentId, value);
      toast.success("Restrições salvas.");
      onClose();
      router.refresh();
    } catch (caught) {
      setFormError(caught instanceof ApiError ? caught.message : "Não foi possível salvar. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog open onOpenChange={(open) => !open && onClose()} title="Restrições de saúde" description="Dado sensível: só quem tem permissão consegue ver." submitLabel="Salvar" isSaving={isSaving} formError={formError} onSubmit={handleSubmit}>
      <TextAreaField id="student-health" label="Restrições" placeholder="Ex.: lesão no joelho direito, hipertensão..." rows={6} maxLength={2000} value={value} onChange={setValue} disabled={isSaving} />
    </RecordFormDialog>
  );
}

export function StudentHealth({ studentId, restrictions, canUpdate }: StudentHealthProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <HealthAlert
        text={restrictions}
        action={
          canUpdate && (
            <Button type="button" variant="outline" onClick={() => setIsOpen(true)}>
              <Pencil /> Editar
            </Button>
          )
        }
      />
      {isOpen && <HealthDialog studentId={studentId} restrictions={restrictions} onClose={() => setIsOpen(false)} />}
    </>
  );
}
