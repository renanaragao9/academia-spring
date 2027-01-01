import { Activity, CalendarDays, Clock, Footprints, LogIn, Repeat, Trophy, Users, UserX } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/EmptyState";
import { SummaryCard } from "@/components/SummaryCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bars, Section } from "@/features/usage/components/ReportBlocks";
import type { StudentUsageReport } from "@/features/usage/types/usageTypes";

const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

const shortDay = (value: string) => `${value.slice(8, 10)}/${value.slice(5, 7)}`;

const fullDay = (value: string) => `${shortDay(value)}/${value.slice(0, 4)}`;

const studentCell = (id: number, name: string) => (
  <TableCell className="font-medium">
    <Link href={`/app/alunos/${id}`} className="text-brand hover:underline">
      {name}
    </Link>
  </TableCell>
);

export function StudentReport({ report }: { report: StudentUsageReport }) {
  const { totals, days, weekdays, hours, frequent, absent } = report;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={LogIn} label="Check-ins" value={String(totals.checkIns)} hint="Presenças no período" />
        <SummaryCard icon={Users} label="Alunos que treinaram" value={String(totals.students)} hint={`de ${totals.activeStudents} ativos`} />
        <SummaryCard icon={Repeat} label="Média por aluno" value={totals.students > 0 ? (totals.checkIns / totals.students).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) : "-"} hint="Treinos no período" />
        <SummaryCard icon={UserX} label="Sumidos" value={String(absent.length)} hint={`14 dias ou mais · ${totals.neverCame} sem nenhum check-in`} isLate={absent.length > 0} />
      </div>

      {totals.checkIns === 0 ? (
        <EmptyState icon={Footprints} title="Nenhum check-in no período" />
      ) : (
        <>
          <div className="grid gap-6 xl:grid-cols-3">
            <Section icon={CalendarDays} title="Check-ins por dia">
              <Bars items={days.map((day) => ({ key: day.date, label: shortDay(day.date), value: day.checkIns, text: String(day.checkIns) }))} />
            </Section>
            <Section icon={Activity} title="Dias da semana">
              <Bars items={weekdays.map((day) => ({ key: String(day.slot), label: WEEKDAYS[day.slot - 1], value: day.checkIns, text: String(day.checkIns) }))} />
            </Section>
            <Section icon={Clock} title="Horários">
              <Bars items={hours.map((hour) => ({ key: String(hour.slot), label: `${String(hour.slot).padStart(2, "0")}h`, value: hour.checkIns, text: String(hour.checkIns) }))} />
            </Section>
          </div>

          <Section icon={Trophy} title="Alunos mais assíduos" description="Quem mais treinou no período.">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Aluno</TableHead>
                  <TableHead className="text-right">Check-ins</TableHead>
                  <TableHead className="text-right">Última visita</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {frequent.map((student) => (
                  <TableRow key={student.id}>
                    {studentCell(student.id, student.name)}
                    <TableCell className="text-right tabular-nums">{student.checkIns}</TableCell>
                    <TableCell className="text-right tabular-nums">{fullDay(student.lastAt)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Section>
        </>
      )}

      {absent.length > 0 && (
        <Section icon={UserX} title="Alunos sumidos" description="Ativos sem vir há 14 dias ou mais. Não depende do período.">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Aluno</TableHead>
                <TableHead className="text-right">Última visita</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {absent.map((student) => (
                <TableRow key={student.id}>
                  {studentCell(student.id, student.name)}
                  <TableCell className="text-right tabular-nums">{fullDay(student.lastAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Section>
      )}
    </div>
  );
}
