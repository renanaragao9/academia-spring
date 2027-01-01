"use client";

import { KeyRound, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { TextField } from "@/components/FormFields";
import { FormBox, RecordFormPage } from "@/components/RecordFormPage";
import { Field, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { userService } from "@/features/user/services/userService";
import { EMPTY_USER_FORM, type RoleOption, type UserFormValues, type UserRecord } from "@/features/user/types/userTypes";
import { userToForm } from "@/features/user/utils/userDisplay";
import { toUserPayload, validateUser, type UserFormErrors } from "@/features/user/validators/userValidators";
import { ApiError } from "@/lib/api/errors";
import { maskPhone } from "@/lib/masks";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

interface UserEditorProps {
  user: UserRecord | null;
  roles: RoleOption[];
}

export function UserEditor({ user, roles }: UserEditorProps) {
  const router = useRouter();
  const [values, setValues] = useState<UserFormValues>(user ? userToForm(user) : EMPTY_USER_FORM);
  const [errors, setErrors] = useState<UserFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();
  const isEdit = user !== null;

  function set<Key extends keyof UserFormValues>(key: Key, value: UserFormValues[Key]): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validateUser(values, isEdit);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      if (user) await userService.update(user.id, toUserPayload(values));
      else await userService.store(toUserPayload(values));

      toast.success(isEdit ? "Usuário atualizado." : "Usuário criado.");
      router.push("/app/usuarios");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setErrors({ name: caught.firstError("name"), email: caught.firstError("email"), password: caught.firstError("password") });
        setFormError(caught.message);
      } else {
        setFormError("Não foi possível salvar o usuário. Tente novamente.");
      }
      setIsSaving(false);
    }
  }

  return (
    <RecordFormPage
      title={isEdit ? "Editar usuário" : "Novo usuário"}
      description="Pessoas da equipe com acesso ao sistema."
      backHref="/app/usuarios"
      backLabel="Usuários"
      isSaving={isSaving}
      formError={formError}
      onSubmit={handleSubmit}
    >
      <FormBox title="Dados do usuário" icon={UserRound}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="user-name" label="Nome" required placeholder="Nome completo" value={values.name} onChange={(value) => set("name", value)} error={errors.name} disabled={isSaving} />
          <TextField id="user-phone" label="Telefone" placeholder="(00) 00000-0000" value={values.phone} onChange={(value) => set("phone", maskPhone(value))} disabled={isSaving} />
        </div>
      </FormBox>

      <FormBox title="Acesso" icon={KeyRound}>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="user-email" label="E-mail" required type="email" placeholder="pessoa@email.com" value={values.email} onChange={(value) => set("email", value)} error={errors.email} disabled={isSaving} />
          <TextField
            id="user-password"
            label="Senha"
            type="password"
            required={!isEdit}
            placeholder={isEdit ? "Deixe em branco para manter" : "8 caracteres ou mais"}
            value={values.password}
            onChange={(value) => set("password", value)}
            error={errors.password}
            hint={isEdit ? undefined : "Usuário ativo recebe a senha no e-mail de boas-vindas."}
            disabled={isSaving}
          />
        </div>
        <Field>
          <FieldLabel htmlFor="user-role">Perfil</FieldLabel>
          <Select value={values.roleId} onValueChange={(value) => set("roleId", value)} disabled={isSaving || roles.length === 0}>
            <SelectTrigger id="user-role" className="w-full">
              <SelectValue placeholder={roles.length === 0 ? "Sem acesso aos perfis" : "Selecione"} />
            </SelectTrigger>
            <SelectContent>
              {roles.map((role) => (
                <SelectItem key={role.id} value={String(role.id)}>
                  {role.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <div className="flex items-center gap-3">
          <Switch id="user-active" checked={values.isActive} onCheckedChange={(checked) => set("isActive", checked)} disabled={isSaving} />
          <FieldLabel htmlFor="user-active">Ativo</FieldLabel>
        </div>
      </FormBox>
    </RecordFormPage>
  );
}
