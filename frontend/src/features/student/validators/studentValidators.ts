import type { StudentFormValues, StudentPayload } from "@/features/student/types/studentTypes";
import { isValidEmail } from "@/lib/masks";

export type StudentFormErrors = Partial<Record<keyof StudentFormValues, string>>;

function parseDecimal(value: string): number | null {
  const normalized = value.trim().replace(",", ".");
  if (!normalized) return null;
  const parsed = Number(normalized);

  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function validateStudent(values: StudentFormValues, isEdit: boolean): StudentFormErrors {
  const errors: StudentFormErrors = {};

  if (values.name.trim().length < 2) errors.name = "Informe o nome do aluno.";
  if (!values.code.trim()) errors.code = "Informe o código do aluno.";
  if (!isValidEmail(values.email.trim())) errors.email = "Informe um e-mail válido.";

  if (!isEdit && values.password.length < 8) errors.password = "A senha deve ter 8 caracteres ou mais.";
  if (isEdit && values.password && values.password.length < 8) errors.password = "A senha deve ter 8 caracteres ou mais.";

  for (const field of ["weight", "height"] as const) {
    const parsed = parseDecimal(values[field]);
    if (parsed !== null && (Number.isNaN(parsed) || parsed < 0 || parsed >= 1000)) errors[field] = "Informe um valor válido.";
  }

  return errors;
}

export function toStudentPayload(values: StudentFormValues): StudentPayload {
  return {
    name: values.name.trim(),
    code: values.code.trim(),
    email: values.email.trim() || null,
    phone: values.phone.trim() || null,
    emergencyContactName: values.emergencyContactName.trim() || null,
    emergencyContactPhone: values.emergencyContactPhone.trim() || null,
    gender: values.gender || null,
    goal: values.goal || null,
    birthDate: values.birthDate || null,
    entryDate: values.entryDate || null,
    weight: parseDecimal(values.weight),
    height: parseDecimal(values.height),
    ...(values.password ? { password: values.password } : {}),
    isActive: values.isActive,
  };
}
