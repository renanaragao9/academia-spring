export interface PaymentType {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface PaymentTypeFormValues {
  name: string;
  description: string;
  isActive: boolean;
}

export const EMPTY_PAYMENT_TYPE_FORM: PaymentTypeFormValues = { name: "", description: "", isActive: true };

export interface PaymentTypePayload {
  name: string;
  description: string | null;
  isActive: boolean;
}
