import type { PasswordFormValues } from "@/features/profile/types/profileTypes";

export type PasswordFormErrors = Partial<Record<keyof PasswordFormValues, string>>;

export function validatePassword(values: PasswordFormValues): PasswordFormErrors {
  const errors: PasswordFormErrors = {};

  if (!values.currentPassword) errors.currentPassword = "Informe a senha atual.";
  if (values.newPassword.length < 8 || values.newPassword.length > 72) errors.newPassword = "A senha deve ter de 8 a 72 caracteres.";
  else if (values.newPassword === values.currentPassword) errors.newPassword = "A nova senha deve ser diferente da atual.";
  if (values.confirmation !== values.newPassword) errors.confirmation = "As senhas não são iguais.";
  else if (!values.confirmation) errors.confirmation = "Repita a nova senha.";

  return errors;
}
