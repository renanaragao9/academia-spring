import { parseDecimal } from "@/lib/numbers";
import type { PlanTypeFormValues, PlanTypePayload } from "@/features/plan-type/types/planTypeTypes";

export type PlanTypeFormErrors = Partial<Record<keyof PlanTypeFormValues, string>>;

export function validatePlanType(values: PlanTypeFormValues): PlanTypeFormErrors {
  const errors: PlanTypeFormErrors = {};
  const name = values.name.trim();

  if (name.length < 1) errors.name = "Informe o nome do plano.";
  else if (name.length > 255) errors.name = "O nome pode ter até 255 caracteres.";

  const amount = values.amountBase.trim();
  if (amount) {
    const parsed = parseDecimal(amount);
    if (parsed === null) errors.amountBase = "Informe um valor válido.";
    else if (parsed >= 1_000_000) errors.amountBase = "O valor máximo é 999.999,99.";
  }

  const period = values.periodDays.trim();
  if (period && (!/^\d+$/.test(period) || Number(period) > 32767)) errors.periodDays = "Informe os dias em número inteiro.";

  return errors;
}

export function toPlanTypePayload(values: PlanTypeFormValues): PlanTypePayload {
  return {
    name: values.name.trim(),
    description: values.description.trim() || null,
    amountBase: values.amountBase.trim() ? parseDecimal(values.amountBase) : null,
    periodDays: values.periodDays.trim() ? Number(values.periodDays) : null,
    isActive: values.isActive,
  };
}
