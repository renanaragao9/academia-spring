import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { PaymentTypeEditor } from "@/features/payment-type/components/PaymentTypeEditor";
import type { PaymentType } from "@/features/payment-type/types/paymentTypeTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Editar forma de pagamento" };

async function EditPaymentType({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "payment-types.update") || !/^\d+$/.test(id)) redirect("/app/formas-pagamento");

  let paymentType: PaymentType;
  try {
    paymentType = await apiServer<PaymentType>(`payment-types/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  return (
    <FreshOnVisit>
      <PaymentTypeEditor paymentType={paymentType} />
    </FreshOnVisit>
  );
}

export default function EditPaymentTypePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditPaymentType params={params} />
    </Suspense>
  );
}
