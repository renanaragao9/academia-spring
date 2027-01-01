import { GraduationCap, MonitorCog } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { PageTitle } from "@/components/PageTitle";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getPanelContext } from "@/features/panel/server/panelServer";
import { ReportFilters } from "@/features/usage/components/ReportFilters";
import { StudentActivity } from "@/features/usage/components/StudentActivity";
import { StudentReport } from "@/features/usage/components/StudentReport";
import { SystemReport } from "@/features/usage/components/SystemReport";
import { REPORT_PERIODS } from "@/features/usage/constants/periods";
import type { StudentActivityReport, StudentUsageReport, UsageReport } from "@/features/usage/types/usageTypes";
import { apiServer } from "@/lib/api/server";
import { can } from "@/lib/auth/permissions";
import { addDaysIso, brazilTodayIso } from "@/lib/dates";

export const metadata = { title: "Relatórios" };

const TABS = [
  { value: "sistema", label: "Sistema", icon: MonitorCog },
  { value: "aluno", label: "Aluno", icon: GraduationCap },
];

interface ReportsPageProps {
  searchParams: Promise<{ aba?: string; dias?: string; usuario?: string }>;
}

async function ReportsContent({ searchParams }: ReportsPageProps) {
  await connection();
  const { permissions } = await getPanelContext();
  if (!can(permissions, "reports.view")) redirect("/app");

  const { aba, dias, usuario } = await searchParams;
  const tab = aba === "aluno" ? "aluno" : "sistema";
  const days = REPORT_PERIODS.find((period) => period.days === Number(dias))?.days ?? 7;
  const userId = /^\d+$/.test(usuario ?? "") ? Number(usuario) : null;
  const today = brazilTodayIso(new Date());
  const range = { from: addDaysIso(today, 1 - days), to: today };
  const system = tab === "sistema" ? await apiServer<UsageReport>("reports/usage", { query: { ...range, userId: userId ?? undefined } }) : null;
  const [students, activity] =
    tab === "aluno" ? await Promise.all([apiServer<StudentUsageReport>("reports/students", { query: range }), apiServer<StudentActivityReport>("reports/students/activity", { query: range })]) : [null, null];

  return (
    <Tabs value={tab} className="gap-4">
      <TabsList variant="line" className="w-full justify-start rounded-none border-b group-data-horizontal/tabs:h-12">
        {TABS.map(({ value, label, icon: Icon }) => (
          <TabsTrigger key={value} asChild className="flex-none px-4 text-base" value={value}>
            <Link href={`/app/relatorios?aba=${value}&dias=${days}`}>
              <Icon />
              {label}
            </Link>
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={tab} className="flex flex-col gap-6">
        <ReportFilters tab={tab} days={days} userId={userId} people={system?.people} />
        <div data-tour="report-content">
          {system && <SystemReport report={system} />}
          {students && activity && (
            <div className="flex flex-col gap-6">
              <StudentReport report={students} />
              <StudentActivity report={activity} />
            </div>
          )}
        </div>
      </TabsContent>
    </Tabs>
  );
}

export default function ReportsPage({ searchParams }: ReportsPageProps) {
  return (
    <>
      <PageTitle title="Relatórios" description="Como o sistema está sendo usado e a frequência dos alunos." />

      <Suspense fallback={<Skeleton className="h-96 w-full" />}>
        <ReportsContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
