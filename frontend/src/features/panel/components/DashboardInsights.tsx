import { Cake, CalendarCheck, ChartColumn, HandCoins } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { EmptyState } from "@/components/EmptyState";
import { SectionTitle } from "@/components/SectionTitle";
import { Card } from "@/components/ui/card";
import { ColumnChart } from "@/features/panel/components/ColumnChart";
import { dailyCheckIns, dueFees, monthlyFlow, upcomingBirthdays } from "@/features/panel/utils/dashboard";
import type { OverviewRecords } from "@/features/panel/utils/overview";
import type { StudentUsageReport } from "@/features/usage/types/usageTypes";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { formatBrl } from "@/lib/numbers";
import { plural } from "@/lib/plural";
import { cn } from "@/lib/utils";

function Block({ icon, title, description, children }: { icon: typeof Cake; title: string; description?: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3">
      <SectionTitle icon={icon} title={title} description={description} />
      <Card className="flex-1 gap-0 p-4">{children}</Card>
    </section>
  );
}

function Person({ studentId, name, imagePath, detail, value, isLate }: { studentId: number; name: string; imagePath: string | null; detail: string; value?: string; isLate?: boolean }) {
  return (
    <li>
      <Link href={`/app/alunos/${studentId}`} className="flex items-center gap-3 rounded-sm py-2 outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50">
        <UserAvatar name={name} imagePath={imagePath} className="size-9" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">{name}</span>
          <span className={cn("text-xs text-muted-foreground", isLate && "text-destructive")}>{detail}</span>
        </span>
        {value && <span className="font-bold tabular-nums">{value}</span>}
      </Link>
    </li>
  );
}

const shortDate = (iso: string) => `${iso.slice(8)}/${iso.slice(5, 7)}`;

export function DashboardInsights({ records, attendance, today }: { records: OverviewRecords; attendance: StudentUsageReport | null; today: string }) {
  const { students, fees, expenses } = records;
  const flow = fees || expenses ? monthlyFlow(fees ?? [], expenses ?? [], today) : null;
  const current = flow?.at(-1);
  const days = attendance ? dailyCheckIns(attendance.days, today) : null;
  const checkIns = days?.reduce((total, day) => total + day.checkIns, 0) ?? 0;
  const due = fees && students ? dueFees(fees, students, today) : null;
  const birthdays = students ? upcomingBirthdays(students, today) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {flow && current && (
        <Block icon={ChartColumn} title="Entradas e saídas" description={`Saldo deste mês: ${formatBrl(current.income - current.expense)}`}>
          {flow.every(({ income, expense }) => income === 0 && expense === 0) ? (
            <EmptyState icon={ChartColumn} title="Nenhuma entrada ou saída nos últimos 6 meses" className="flex-1" />
          ) : (
            <ColumnChart title="Entradas e saídas dos últimos 6 meses" series={["Recebido", "Pago"]} columns={flow.map(({ key, label, income, expense }) => ({ key, label, values: [income, expense] }))} format={formatBrl} />
          )}
        </Block>
      )}
      {days && (
        <Block icon={CalendarCheck} title="Frequência" description={`${plural(checkIns, "check-in")} nos últimos 14 dias`}>
          {checkIns === 0 ? (
            <EmptyState icon={CalendarCheck} title="Nenhum check-in nos últimos 14 dias" className="flex-1" />
          ) : (
            <ColumnChart title="Check-ins por dia nos últimos 14 dias" series={["Check-ins"]} columns={days.map((day) => ({ key: day.date, label: day.label, values: [day.checkIns] }))} format={String} />
          )}
        </Block>
      )}
      {due && (
        <Block icon={HandCoins} title="Cobrar agora" description="Atrasadas e as que vencem em 7 dias">
          {due.length === 0 ? (
            <EmptyState icon={HandCoins} title="Nada a cobrar" className="flex-1" />
          ) : (
            <ul className="divide-y">
              {due.map((item) => (
                <Person key={item.id} studentId={item.studentId} name={item.name} imagePath={item.imagePath} detail={`${item.overdue ? "Venceu" : "Vence"} em ${shortDate(item.dueDate)}`} value={formatBrl(item.amount)} isLate={item.overdue} />
              ))}
            </ul>
          )}
        </Block>
      )}
      {birthdays && (
        <Block icon={Cake} title="Aniversários" description="Hoje e nos próximos 7 dias">
          {birthdays.length === 0 ? (
            <EmptyState icon={Cake} title="Nenhum aniversário por perto" className="flex-1" />
          ) : (
            <ul className="divide-y">
              {birthdays.map((item) => (
                <Person key={item.studentId} studentId={item.studentId} name={item.name} imagePath={item.imagePath} detail={item.isToday ? "Hoje" : shortDate(item.date)} />
              ))}
            </ul>
          )}
        </Block>
      )}
    </div>
  );
}
