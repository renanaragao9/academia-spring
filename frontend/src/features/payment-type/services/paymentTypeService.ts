import type { PaymentType, PaymentTypePayload } from "@/features/payment-type/types/paymentTypeTypes";
import { api } from "@/lib/api/client";

export const paymentTypeService = {
  store: (payload: PaymentTypePayload) => api<PaymentType>("payment-types", { method: "POST", json: payload }),
  update: (id: number, payload: PaymentTypePayload) => api<PaymentType>(`payment-types/${id}`, { method: "PUT", json: payload }),
  remove: (id: number) => api<null>(`payment-types/${id}`, { method: "DELETE" }),
};
