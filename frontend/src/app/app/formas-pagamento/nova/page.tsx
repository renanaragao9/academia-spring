import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { PaymentTypeEditor } from "@/features/payment-type/components/PaymentTypeEditor";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";

export const metadata = { title: "Nova forma de pagamento" };

async function NewPaymentType() {
  const { permissions } = await getPanelContext();
  if (!can(permissions, "payment-types.create")) redirect("/app/formas-pagamento");

  return (
    <FreshOnVisit>
      <PaymentTypeEditor paymentType={null} />
    </FreshOnVisit>
  );
}

export default function NewPaymentTypePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewPaymentType />
    </Suspense>
  );
}
