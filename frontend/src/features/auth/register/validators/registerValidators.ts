import type { RegisterValues } from "@/features/auth/register/types/registerTypes";
import type { RegisterData } from "@/lib/auth/authTypes";

export type RegisterErrors = Partial<Record<keyof RegisterValues, string>>;

export interface PasswordRule {
  key: string;
  label: string;
  met: boolean;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function passwordRules(password: string): PasswordRule[] {
  return [{ key: "length", label: "8 caracteres ou mais", met: password.length >= 8 }];
}

export function isStrongPassword(password: string): boolean {
  return passwordRules(password).every((rule) => rule.met);
}

export function isValidName(name: string): boolean {
  return name.trim().length >= 2;
}

export function isValidEmail(email: string): boolean {
  return EMAIL.test(email.trim());
}

export function validateRegister(values: RegisterValues): RegisterErrors {
  const errors: RegisterErrors = {};
  if (!isValidName(values.name)) errors.name = "Informe seu nome.";
  if (!isValidName(values.companyName)) errors.companyName = "Informe o nome da academia.";
  if (!isValidEmail(values.email)) errors.email = "Informe um e-mail válido.";
  if (!isStrongPassword(values.password)) errors.password = "A senha deve ter 8 caracteres ou mais.";
  if (values.password !== values.confirmPassword) errors.confirmPassword = "As senhas não coincidem.";
  return errors;
}

export function toRegisterPayload(values: RegisterValues): RegisterData {
  return {
    name: values.name.trim(),
    companyName: values.companyName.trim(),
    email: values.email.trim().toLowerCase(),
    password: values.password,
  };
}
