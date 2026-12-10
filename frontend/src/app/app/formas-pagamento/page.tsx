import { redirect } from "next/navigation";
import { Suspense } from "react";

import { SearchForm } from "@/components/SearchForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { PaymentTypesManager } from "@/features/payment-type/components/PaymentTypesManager";
import { getPaymentTypes } from "@/features/payment-type/server/paymentTypeServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Formas de pagamento" };

async function PaymentTypesContent({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const search = readParam(params.search).trim();
  const { permissions } = await getPanelContext();

  if (!can(permissions, "payment-types.view")) redirect("/app");

  const paymentTypes = await getPaymentTypes({ search });

  return (
    <>
      <PaymentTypesManager
        paymentTypes={paymentTypes}
        canCreate={can(permissions, "payment-types.create")}
        canUpdate={can(permissions, "payment-types.update")}
        canDelete={can(permissions, "payment-types.delete")}
        search={<SearchForm action="/app/formas-pagamento" defaultValue={search} placeholder="Buscar por nome ou descrição" />}
      />
    </>
  );
}

export default function PaymentTypesPage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <>
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Formas de pagamento</h1>
        <p className="text-muted-foreground">Formas de pagamento aceitas pela academia.</p>
      </div>

      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <PaymentTypesContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
