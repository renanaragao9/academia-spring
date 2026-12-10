import type { UserFormValues, UserPayload } from "@/features/user/types/userTypes";
import { isValidEmail } from "@/lib/masks";

export type UserFormErrors = Partial<Record<keyof UserFormValues, string>>;

export function validateUser(values: UserFormValues, isEdit: boolean): UserFormErrors {
  const errors: UserFormErrors = {};

  if (values.name.trim().length < 2) errors.name = "Informe o nome do usuário.";
  if (!isValidEmail(values.email.trim())) errors.email = "Informe um e-mail válido.";
  if ((!isEdit || values.password) && values.password.length < 8) errors.password = "A senha deve ter 8 caracteres ou mais.";

  return errors;
}

export function toUserPayload(values: UserFormValues): UserPayload {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    phone: values.phone.trim() || null,
    roleId: values.roleId ? Number(values.roleId) : null,
    status: values.isActive ? "active" : "inactive",
    ...(values.password ? { password: values.password } : {}),
  };
}
