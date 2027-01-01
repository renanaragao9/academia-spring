"use client";

import { KeyRound, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";

import { InfoNotice } from "@/components/InfoNotice";
import { FormErrorAlert } from "@/components/FormErrorAlert";
import { TextField } from "@/components/FormFields";
import { FormBox } from "@/components/RecordFormPage";
import { Button } from "@/components/ui/button";
import { profileService } from "@/features/profile/services/profileService";
import { EMPTY_PASSWORD_FORM, type PasswordFormValues } from "@/features/profile/types/profileTypes";
import { validatePassword, type PasswordFormErrors } from "@/features/profile/validators/profileValidators";
import { ApiError } from "@/lib/api/errors";
import { toast } from "@/lib/toast";
import { useSavingState } from "@/lib/useSavingState";

interface ChangePasswordFormProps {
  email: string;
  onChangePassword?: (passwords: { currentPassword: string; newPassword: string }) => Promise<unknown>;
}

export function ChangePasswordForm({ email, onChangePassword = profileService.changePassword }: ChangePasswordFormProps) {
  const [values, setValues] = useState<PasswordFormValues>(EMPTY_PASSWORD_FORM);
  const [errors, setErrors] = useState<PasswordFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useSavingState();

  function set(key: keyof PasswordFormValues, value: string): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setFormError(null);

    const found = validatePassword(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setIsSaving(true);
    try {
      await onChangePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      setValues(EMPTY_PASSWORD_FORM);
      toast.success("Senha alterada. Os outros aparelhos foram desconectados.");
    } catch (caught) {
      if (caught instanceof ApiError && caught.status === 422) setErrors({ currentPassword: caught.message });
      else if (caught instanceof ApiError) setFormError(caught.firstError("newPassword") ?? caught.message);
      else setFormError("Não foi possível trocar a senha. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormBox title="Trocar senha" icon={KeyRound} tour="profile-password">
        {formError && <FormErrorAlert message={formError} />}
        <input type="text" name="username" autoComplete="username" value={email} readOnly hidden />
        <TextField id="password-current" label="Senha atual" type="password" required autoComplete="current-password" placeholder="Digite sua senha atual" value={values.currentPassword} onChange={(value) => set("currentPassword", value)} error={errors.currentPassword} disabled={isSaving} />
        <TextField id="password-new" label="Nova senha" type="password" required autoComplete="new-password" placeholder="8 caracteres ou mais" value={values.newPassword} onChange={(value) => set("newPassword", value)} error={errors.newPassword} disabled={isSaving} />
        <TextField id="password-confirmation" label="Repita a nova senha" type="password" required autoComplete="new-password" placeholder="Digite a nova senha novamente" value={values.confirmation} onChange={(value) => set("confirmation", value)} error={errors.confirmation} disabled={isSaving} />
        <InfoNotice message="Ao trocar, você continua conectado só neste aparelho." />
        <Button type="submit" disabled={isSaving} className="self-end">
          {isSaving ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />} Trocar senha
        </Button>
      </FormBox>
    </form>
  );
}
