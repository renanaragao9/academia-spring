import { Clock, Dumbbell, LayoutDashboard, MousePointerClick, Smartphone } from "lucide-react";
import Link from "next/link";

import { SectionTitle } from "@/components/SectionTitle";
import { SummaryCard } from "@/components/SummaryCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Section } from "@/features/usage/components/ReportBlocks";
import type { StudentActivityReport } from "@/features/usage/types/usageTypes";
import { formatDuration } from "@/features/usage/utils/usage";

const dateTime = (value: string) => `${value.slice(8, 10)}/${value.slice(5, 7)} ${value.slice(11, 16)}`;

const SOURCES: Record<string, string> = { APP: "App", TOTEM: "Totem" };

function StudentLinkCell({ id, name }: { id: number; name: string }) {
  return (
    <TableCell className="font-medium">
      <Link href={`/app/alunos/${id}`} className="text-brand hover:underline">
        {name}
      </Link>
    </TableCell>
  );
}

function Head({ first, columns }: { first: string[]; columns: string[] }) {
  return (
    <TableHeader>
      <TableRow>
        {first.map((title) => (
          <TableHead key={title}>{title}</TableHead>
        ))}
        {columns.map((title) => (
          <TableHead key={title} className="text-right">
            {title}
          </TableHead>
        ))}
      </TableRow>
    </TableHeader>
  );
}

const Numeric = ({ value }: { value: string | number }) => <TableCell className="text-right tabular-nums">{value}</TableCell>;

const Empty = ({ text }: { text: string }) => <p className="p-4 text-sm text-muted-foreground">{text}</p>;

export function StudentActivity({ report }: { report: StudentActivityReport }) {
  const { totals, screens, buttons, usage, workouts } = report;

  return (
    <div className="flex flex-col gap-6">
      <Section icon={Dumbbell} title="Como os alunos fazem a ficha" description="Um treino por aluno, dia e divisão.">
        {workouts.length === 0 ? (
          <Empty text="Nenhum treino registrado no período." />
        ) : (
          <Table>
            <Head first={["Aluno", "Treino", "Início"]} columns={["Duração", "Exercícios feitos", "Séries", "Repetições", "Pausas", "Descansos pulados"]} />
            <TableBody>
              {workouts.map((workout) => (
                <TableRow key={`${workout.id}-${workout.startedAt}-${workout.division}`}>
                  <StudentLinkCell id={workout.id} name={workout.name} />
                  <TableCell className="text-muted-foreground">
                    {workout.sheet} · {workout.division}
                  </TableCell>
                  <TableCell className="tabular-nums">{dateTime(workout.startedAt)}</TableCell>
                  <Numeric value={formatDuration(Math.round((Date.parse(workout.lastAt) - Date.parse(workout.startedAt)) / 1000))} />
                  <Numeric value={`${workout.exercisesDone} de ${workout.exercisesStarted}`} />
                  <Numeric value={workout.series} />
                  <Numeric value={workout.repetitions} />
                  <Numeric value={workout.pauses} />
                  <Numeric value={workout.restSkips} />
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Section>

      <SectionTitle icon={Smartphone} title="Uso do app e do totem" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard icon={Smartphone} label="Alunos conectados" value={String(totals.students)} hint="App ou totem" />
        <SummaryCard icon={Clock} label="Tempo de uso" value={formatDuration(totals.seconds)} hint={totals.students > 0 ? `${formatDuration(Math.round(totals.seconds / totals.students))} por aluno` : "-"} />
        <SummaryCard icon={LayoutDashboard} label="Telas abertas" value={String(totals.views)} hint="No período" />
        <SummaryCard icon={MousePointerClick} label="Botões usados" value={String(totals.clicks)} hint="Cliques no período" />
      </div>

      {totals.views + totals.clicks + totals.seconds > 0 && (
        <>
          <Section icon={Clock} title="Tempo por aluno">
            <Table>
              <Head first={["Aluno"]} columns={["Tempo", "Telas", "Cliques", "Último uso"]} />
              <TableBody>
                {usage.map((student) => (
                  <TableRow key={student.id}>
                    <StudentLinkCell id={student.id} name={student.name} />
                    <Numeric value={formatDuration(student.seconds)} />
                    <Numeric value={student.views} />
                    <Numeric value={student.clicks} />
                    <Numeric value={dateTime(student.lastAt)} />
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Section>

          <div className="grid gap-6 xl:grid-cols-2">
            <Section icon={LayoutDashboard} title="Telas do aluno">
              <Table>
                <Head first={["Tela", "Onde"]} columns={["Acessos", "Tempo", "Alunos"]} />
                <TableBody>
                  {screens.map((screen) => (
                    <TableRow key={`${screen.source}-${screen.screen}`}>
                      <TableCell className="font-medium">{screen.screen}</TableCell>
                      <TableCell className="text-muted-foreground">{SOURCES[screen.source] ?? screen.source}</TableCell>
                      <Numeric value={screen.views} />
                      <Numeric value={formatDuration(screen.seconds)} />
                      <Numeric value={screen.students} />
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Section>
            <Section icon={MousePointerClick} title="Botões mais usados pelos alunos">
              <Table>
                <Head first={["Botão", "Tela"]} columns={["Cliques", "Alunos"]} />
                <TableBody>
                  {buttons.map((button) => (
                    <TableRow key={`${button.screen}-${button.label}`}>
                      <TableCell className="font-medium">{button.label}</TableCell>
                      <TableCell className="text-muted-foreground">{button.screen}</TableCell>
                      <Numeric value={button.clicks} />
                      <Numeric value={button.students} />
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Section>
          </div>
        </>
      )}
    </div>
  );
}
