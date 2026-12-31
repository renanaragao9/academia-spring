import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { MonthlyFeeEditor } from "@/features/monthly-fee/components/MonthlyFeeEditor";
import { getMonthlyFeeOptions } from "@/features/monthly-fee/server/monthlyFeeServer";
import type { MonthlyFee } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Editar mensalidade" };

async function EditMonthlyFee({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<RawSearchParams> }) {
  const { id } = await params;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "monthly-fees.update") || !/^\d+$/.test(id)) redirect("/app/mensalidades");

  let fee: MonthlyFee;
  try {
    fee = await apiServer<MonthlyFee>(`monthly-fees/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }

  const back = readParam((await searchParams).voltar);

  return (
    <FreshOnVisit>
      <MonthlyFeeEditor fee={fee} options={await getMonthlyFeeOptions()} backHref={back.startsWith("/app/") ? back : "/app/mensalidades"} />
    </FreshOnVisit>
  );
}

export default function EditMonthlyFeePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<RawSearchParams> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <EditMonthlyFee params={params} searchParams={searchParams} />
    </Suspense>
  );
}
