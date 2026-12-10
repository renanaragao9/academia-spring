import type { PaymentTypeFormValues, PaymentTypePayload } from "@/features/payment-type/types/paymentTypeTypes";

export type PaymentTypeFormErrors = Partial<Record<keyof PaymentTypeFormValues, string>>;

export function validatePaymentType(values: PaymentTypeFormValues): PaymentTypeFormErrors {
  const errors: PaymentTypeFormErrors = {};
  const name = values.name.trim();

  if (name.length < 1) errors.name = "Informe o nome da forma.";
  else if (name.length > 255) errors.name = "O nome pode ter até 255 caracteres.";

  return errors;
}

export function toPaymentTypePayload(values: PaymentTypeFormValues): PaymentTypePayload {
  return { name: values.name.trim(), description: values.description.trim() || null, isActive: values.isActive };
}
