"use client";

import { Camera, KeyRound, Loader2, Siren, Target, UserRound, WandSparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { RequiredMark } from "@/components/RequiredMark";
import { DateField, TextField } from "@/components/FormFields";
import { PhotoPicker } from "@/components/PhotoPicker";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { studentService } from "@/features/student/services/studentService";
import { EMPTY_STUDENT_FORM, GENDERS, GOALS, type Student, type StudentFormValues } from "@/features/student/types/studentTypes";
import { studentToForm } from "@/features/student/utils/studentDisplay";
import { toStudentPayload, validateStudent, type StudentFormErrors } from "@/features/student/validators/studentValidators";
import { ApiError } from "@/lib/api/errors";
import { maskPhone } from "@/lib/masks";
import { toast } from "@/lib/toast";
import { usePhotoPicker } from "@/lib/usePhotoPicker";
import { useSavingState } from "@/lib/useSavingState";

interface StudentEditorProps {
  student: Student | null;
  backHref?: string;
}

export function StudentEditor({ student, backHref = "/app/alunos" }: StudentEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<StudentFormValues>(student ? studentToForm(student) : EMPTY_STUDENT_FORM);
  const [errors, setErrors] = useState<StudentFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
  const picker = usePhotoPicker();
  const [savedId, setSavedId] = useState(student?.id ?? null);
  const [isGenerating, setIsGenerating] = useState(false);
  const isEdit = student !== null;

  function set<Key extends keyof StudentFormValues>(key: Key, value: StudentFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function generateCode(): Promise<void> {
    setIsGenerating(true);
    try {
      const { code } = await studentService.nextCode();
      set("code", code);
      setErrors((current) => ({ ...current, code: undefined }));
    } catch {
      toast.error("Não foi possível gerar o código.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateStudent(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (picker.photo && !picker.crop) return setFormError("Aguarde a foto carregar e salve de novo.");

    setIsSaving(true);
    try {
      const photo = await picker.cropped();
      const payload = toStudentPayload(values);
      const saved = savedId === null ? await studentService.store(payload) : await studentService.update(savedId, payload);
      setSavedId(saved.id);
      if (photo) await studentService.uploadPhoto(saved.id, photo);

      toast.success(isEdit ? "Aluno atualizado." : "Aluno criado.");
      router.push(backHref);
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
      setIsSaving(false);
    }
  }

  return (
    <RecordFormPage
      title={isEdit ? "Editar aluno" : "Novo aluno"}
      description="Dados cadastrais e de acesso do aluno."
      backHref={backHref}
      backLabel={backHref.startsWith("/app/alunos/") ? "Aluno" : "Alunos"}
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Dados do aluno" icon={UserRound}>
        <TextField id="student-name" label="Nome" required placeholder="Nome completo" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field data-invalid={Boolean(errors.code)}>
            <FieldLabel htmlFor="student-code">Código <RequiredMark /></FieldLabel>
            <InputGroup>
              <InputGroupInput id="student-code" placeholder="Ex.: 482913" value={values.code} onChange={(event) => set("code", event.target.value)} aria-invalid={Boolean(errors.code)} disabled={isSaving} />
              <InputGroupAddon align="inline-end">
                <InputGroupButton className="cursor-pointer" onClick={generateCode} disabled={isSaving || isGenerating}>
                  {isGenerating ? <Loader2 className="animate-spin" /> : <WandSparkles />} Gerar
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {errors.code && <FieldError>{errors.code}</FieldError>}
          </Field>
          <TextField id="student-phone" label="Telefone" placeholder="(00) 00000-0000" value={values.phone} onChange={(value) => set("phone", maskPhone(value))} disabled={isSaving} />
        </div>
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
        <div className="flex items-center gap-3">
          <Switch id="student-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="student-active">Ativo</FieldLabel>
        </div>
      </FormBox>

      <FormBox title="Foto" icon={Camera}>
        <PhotoPicker id="student-photo" picker={picker} currentUrl={student?.imagePath} disabled={isSaving} confirmedHint="Clique em Salvar no fim da página para gravar o aluno com esta foto." />
      </FormBox>

      <FormBox title="Contato de emergência" icon={Siren}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="student-emergency-name" label="Contato de emergência" placeholder="Nome e parentesco" maxLength={255} value={values.emergencyContactName} onChange={(value) => set("emergencyContactName", value)} disabled={isSaving} />
          <TextField id="student-emergency-phone" label="Telefone de emergência" placeholder="(00) 00000-0000" value={values.emergencyContactPhone} onChange={(value) => set("emergencyContactPhone", maskPhone(value))} disabled={isSaving} />
        </div>
      </FormBox>

      <FormBox title="Acesso" icon={KeyRound}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="student-email" label="E-mail" required type="email" placeholder="aluno@email.com" value={values.email} onChange={(value) => set("email", value)} error={errors.email} disabled={isSaving} />
          <TextField
            id="student-password"
            label="Senha"
            type="password"
            placeholder={isEdit ? "Deixe em branco para manter" : "8 caracteres ou mais"}
            hint={isEdit ? undefined : "Deixe em branco para gerar. A senha temporária vai no e-mail de boas-vindas."}
            value={values.password}
            onChange={(value) => set("password", value)}
            error={errors.password}
            disabled={isSaving}
          />
        </div>
      </FormBox>

      <FormBox title="Treino e medidas" icon={Target}>
        <Field>
          <FieldLabel htmlFor="student-goal">Objetivo</FieldLabel>
          <Select value={values.goal} onValueChange={(value) => set("goal", value === "none" ? "" : value)} disabled={isSaving}>
            <SelectTrigger id="student-goal" className="w-full">
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">Não informado</SelectItem>
              {GOALS.map((goal) => (
                <SelectItem key={goal} value={goal}>
                  {goal}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <DateField id="student-entry" label="Entrada" value={values.entryDate} onChange={(value) => set("entryDate", value)} disabled={isSaving} />
          <TextField id="student-weight" label="Peso (kg)" inputMode="decimal" placeholder="70,5" value={values.weight} onChange={(value) => set("weight", value)} error={errors.weight} disabled={isSaving} />
          <TextField id="student-height" label="Altura (m)" inputMode="decimal" placeholder="1,75" value={values.height} onChange={(value) => set("height", value)} error={errors.height} disabled={isSaving} />
        </div>
      </FormBox>
    </RecordFormPage>
  );
}
