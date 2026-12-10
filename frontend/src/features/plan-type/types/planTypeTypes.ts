export interface PlanType {
  id: number;
  name: string;
  description: string | null;
  amountBase: number | null;
  periodDays: number | null;
  isActive: boolean;
}

export interface PlanTypeFormValues {
  name: string;
  description: string;
  amountBase: string;
  periodDays: string;
  isActive: boolean;
}

export const EMPTY_PLAN_TYPE_FORM: PlanTypeFormValues = { name: "", description: "", amountBase: "", periodDays: "", isActive: true };

export interface PlanTypePayload {
  name: string;
  description: string | null;
  amountBase: number | null;
  periodDays: number | null;
  isActive: boolean;
}
