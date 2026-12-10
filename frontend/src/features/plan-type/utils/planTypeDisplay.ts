import { toDecimalInput } from "@/lib/numbers";
import type { PlanType, PlanTypeFormValues } from "@/features/plan-type/types/planTypeTypes";

export function planTypeToForm(planType: PlanType): PlanTypeFormValues {
  return { name: planType.name, description: planType.description ?? "", amountBase: toDecimalInput(planType.amountBase), periodDays: planType.periodDays === null ? "" : String(planType.periodDays), isActive: planType.isActive };
}

export function filterPlanTypes(planTypes: readonly PlanType[], search: string): PlanType[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...planTypes];

  return planTypes.filter((planType) => planType.name.toLowerCase().includes(term) || (planType.description ?? "").toLowerCase().includes(term));
}
