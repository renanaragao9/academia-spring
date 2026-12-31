import { redirect } from "next/navigation";
import { Suspense } from "react";

import { FreshOnVisit } from "@/components/FreshOnVisit";
import { Skeleton } from "@/components/ui/skeleton";
import { MonthlyFeeEditor } from "@/features/monthly-fee/components/MonthlyFeeEditor";
import { getMonthlyFeeOptions } from "@/features/monthly-fee/server/monthlyFeeServer";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { can } from "@/lib/auth/permissions";
import { readParam, type RawSearchParams } from "@/lib/searchParams";

export const metadata = { title: "Nova mensalidade" };

async function NewMonthlyFee({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  const params = await searchParams;
  const { permissions } = await getPanelContext();
  if (!can(permissions, "monthly-fees.create")) redirect("/app/mensalidades");

  const student = readParam(params.aluno);
  const studentId = /^\d+$/.test(student) ? Number(student) : undefined;

  return (
    <FreshOnVisit>
      <MonthlyFeeEditor fee={null} options={await getMonthlyFeeOptions()} defaultStudentId={studentId} backHref={studentId ? `/app/alunos/${studentId}` : "/app/mensalidades"} />
    </FreshOnVisit>
  );
}

export default function NewMonthlyFeePage({ searchParams }: { searchParams: Promise<RawSearchParams> }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <NewMonthlyFee searchParams={searchParams} />
    </Suspense>
  );
}
