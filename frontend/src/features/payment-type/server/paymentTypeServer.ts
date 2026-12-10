import "server-only";

import type { PaymentType } from "@/features/payment-type/types/paymentTypeTypes";
import { filterPaymentTypes } from "@/features/payment-type/utils/paymentTypeDisplay";
import { apiServer } from "@/lib/api/server";

export async function getPaymentTypes({ search }: { search: string }): Promise<PaymentType[]> {
  const found = filterPaymentTypes(await apiServer<PaymentType[]>("payment-types"), search);
  return found;
}
