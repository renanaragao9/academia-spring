import type { PaymentType, PaymentTypeFormValues } from "@/features/payment-type/types/paymentTypeTypes";

export function paymentTypeToForm(paymentType: PaymentType): PaymentTypeFormValues {
  return { name: paymentType.name, description: paymentType.description ?? "", isActive: paymentType.isActive };
}

export function filterPaymentTypes(paymentTypes: readonly PaymentType[], search: string): PaymentType[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...paymentTypes];

  return paymentTypes.filter((paymentType) => paymentType.name.toLowerCase().includes(term) || (paymentType.description ?? "").toLowerCase().includes(term));
}
