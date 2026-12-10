"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { DateField, TextField } from "@/components/FormFields";
import { RecordFormDialog } from "@/components/RecordFormDialog";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { studentService } from "@/features/student/services/studentService";
import { EMPTY_STUDENT_FORM, GENDERS, type Student, type StudentFormValues } from "@/features/student/types/studentTypes";
import { studentToForm } from "@/features/student/utils/studentDisplay";
import { toStudentPayload, validateStudent, type StudentFormErrors } from "@/features/student/validators/studentValidators";
import { ApiError } from "@/lib/api/errors";
import { maskPhone } from "@/lib/masks";

interface StudentFormDialogProps {
  student: Student | null;
  onOpenChange: (open: boolean) => void;
}

export function StudentFormDialog({ student, onOpenChange }: StudentFormDialogProps) {
  const router = useRouter();
  const [values, setValues] = useState<StudentFormValues>(student ? studentToForm(student) : EMPTY_STUDENT_FORM);
  const [errors, setErrors] = useState<StudentFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isEdit = student !== null;

  function set<Key extends keyof StudentFormValues>(key: Key, value: StudentFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateStudent(values, isEdit);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (student) await studentService.update(student.id, toStudentPayload(values));
      else await studentService.store(toStudentPayload(values));

      toast.success(isEdit ? "Aluno atualizado." : "Aluno criado.");
      onOpenChange(false);
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({
          name: caught.firstError("name"),
          code: caught.firstError("code"),
          email: caught.firstError("email"),
          password: caught.firstError("password"),
          weight: caught.firstError("weight"),
          height: caught.firstError("height"),
        });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o aluno. Tente novamente.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <RecordFormDialog
      open
      onOpenChange={onOpenChange}
      title={isEdit ? "Editar aluno" : "Incluir aluno"}
      description="Dados cadastrais e de acesso do aluno."
      submitLabel="Salvar"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <TextField id="student-name" label="Nome" required placeholder="Nome completo" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField id="student-code" label="Código" required placeholder="Ex.: 0001" value={values.code} onChange={(value) => set("code", value)} error={errors.code} disabled={isSaving} />
        <TextField id="student-phone" label="Telefone" placeholder="(00) 00000-0000" value={values.phone} onChange={(value) => set("phone", maskPhone(value))} disabled={isSaving} />
      </div>
      <TextField id="student-email" label="E-mail" type="email" placeholder="aluno@email.com" value={values.email} onChange={(value) => set("email", value)} error={errors.email} disabled={isSaving} />
      <TextField
        id="student-password"
        label="Senha"
        type="password"
        required={!isEdit}
        placeholder={isEdit ? "Deixe em branco para manter" : "8 caracteres ou mais"}
        value={values.password}
        onChange={(value) => set("password", value)}
        error={errors.password}
        disabled={isSaving}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="student-gender">Gênero</FieldLabel>
          <Select value={values.gender} onValueChange={(value) => set("gender", value)} disabled={isSaving}>
            <SelectTrigger id="student-gender" className="w-full">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              {GENDERS.map((gender) => (
                <SelectItem key={gender} value={gender}>
                  {gender}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <DateField id="student-birth" label="Nascimento" value={values.birthDate} onChange={(value) => set("birthDate", value)} disabled={isSaving} />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <DateField id="student-entry" label="Entrada" value={values.entryDate} onChange={(value) => set("entryDate", value)} disabled={isSaving} />
        <TextField id="student-weight" label="Peso (kg)" inputMode="decimal" placeholder="70,5" value={values.weight} onChange={(value) => set("weight", value)} error={errors.weight} disabled={isSaving} />
        <TextField id="student-height" label="Altura (m)" inputMode="decimal" placeholder="1,75" value={values.height} onChange={(value) => set("height", value)} error={errors.height} disabled={isSaving} />
      </div>
      <div className="flex items-center gap-3">
        <Switch id="student-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
        <FieldLabel htmlFor="student-active">Ativo</FieldLabel>
      </div>
    </RecordFormDialog>
  );
}
