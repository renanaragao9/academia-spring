import { BicepsFlexed, CalendarCheck, CalendarDays, ClipboardList, Dumbbell, Hourglass, Layers, Pencil, Repeat } from "lucide-react";
import Link from "next/link";

import { BackLink } from "@/components/BackLink";
import { CardStat } from "@/components/CardStat";
import { IconCircle } from "@/components/IconCircle";
import { PageTitle } from "@/components/PageTitle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ExerciseMedia } from "@/features/exercise/components/ExerciseMedia";
import { HealthAlert } from "@/features/student/components/HealthAlert";
import { StudentLink } from "@/features/student/components/StudentLink";
import type { Option, TrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import type { buildSheetDetail } from "@/features/training-sheet/utils/sheetDetail";
import { formatIsoDate } from "@/features/training-sheet/utils/trainingSheetDisplay";
import { toDecimalInput } from "@/lib/numbers";
import { plural } from "@/lib/plural";

interface TrainingSheetDetailProps {
  sheet: TrainingSheet;
  students: Option[];
  detail: ReturnType<typeof buildSheetDetail>;
  status: string;
  backHref: string;
  editHref: string | null;
  healthRestrictions: string | null;
}

const series = (value: number | null) => value ?? "-";
const load = (value: number | null) => (value === null ? "-" : `${toDecimalInput(value)} kg`);
const rest = (value: number | null) => (value === null ? "-" : `${value} s`);

export function TrainingSheetDetail({ sheet, students, detail, status, backHref, editHref, healthRestrictions }: TrainingSheetDetailProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackLink href={backHref} label="Voltar" />
        {editHref && (
          <Button asChild className="h-10 px-4 text-sm">
            <Link href={editHref}>
              <Pencil className="size-4" /> Editar ficha
            </Link>
          </Button>
        )}
      </div>

      <PageTitle title="Ficha de treino" description="Período, treinos e exercícios do aluno." />

      {healthRestrictions && <HealthAlert text={healthRestrictions} />}

      <Card className="rounded-sm" data-tour="sheet-summary">
        <CardContent className="flex flex-col gap-8 py-2 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <IconCircle icon={ClipboardList} className="size-12 [&_svg]:size-6" />
              <div className="min-w-0">
                <h2 className="text-2xl font-bold tracking-tight wrap-break-word">{sheet.name}</h2>
                <p className="text-muted-foreground"><StudentLink students={students} studentId={sheet.studentId} /></p>
              </div>
            </div>
            <Badge variant={sheet.isActive ? "default" : "secondary"}>
              {sheet.isActive ? "Ativa" : "Inativa"}
            </Badge>
          </div>

          <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {[
              { icon: CalendarDays, label: "Início", value: formatIsoDate(sheet.startDate) },
              { icon: CalendarCheck, label: "Fim", value: formatIsoDate(sheet.endDate) },
              { icon: Hourglass, label: "Prazo", value: status },
              { icon: Layers, label: "Treinos", value: detail.divisions.length },
              { icon: Dumbbell, label: "Exercícios", value: detail.totalExercises },
              { icon: Repeat, label: "Séries no total", value: detail.totalSeries },
            ].map(({ icon, label, value }) => (
              <div key={label} className="flex items-center gap-4">
                <IconCircle icon={icon} className="size-12 [&_svg]:size-5" />
                <div className="min-w-0">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="text-lg font-bold">{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          {detail.muscleSummary.length > 0 && (
            <div className="flex flex-col gap-3 border-t pt-6">
              <h2 className="flex items-center gap-3 font-semibold">
                <IconCircle icon={BicepsFlexed} className="size-10 [&_svg]:size-5" />
                Séries por grupo muscular
              </h2>
              <div className="flex flex-wrap gap-2">
                {detail.muscleSummary.map((group) => (
                  <Badge key={group.name} variant="outline" className="h-7 px-3">
                    {group.name === "-" ? "Sem grupo" : group.name}: {group.series}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {detail.divisions.length === 0 && <p className="rounded-sm border bg-card p-6 text-center text-muted-foreground">Esta ficha ainda não tem treinos.</p>}

      {detail.divisions.map((division) => (
        <section key={division.id} className="overflow-hidden rounded-sm border bg-card" data-tour="sheet-division">
          <header className="flex flex-wrap items-center justify-between gap-2 border-b bg-muted/40 px-4 py-3">
            <div className="min-w-0">
              <h2 className="font-semibold">{division.name}</h2>
              <p className="text-xs text-muted-foreground">{division.muscleGroups.join(", ") || "Sem grupo muscular"}</p>
            </div>
            <p className="text-sm text-muted-foreground">
              {plural(division.exercises.length, "exercício")} · {plural(division.series, "série")}
            </p>
          </header>

          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10 px-4">#</TableHead>
                  <TableHead>Exercício</TableHead>
                  <TableHead className="text-center">Séries</TableHead>
                  <TableHead className="text-center">Repetições</TableHead>
                  <TableHead className="text-center">Carga</TableHead>
                  <TableHead className="pr-4 text-center">Descanso</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {division.exercises.map((exercise, index) => (
                  <TableRow key={exercise.id}>
                    <TableCell className="px-4 text-muted-foreground">{index + 1}</TableCell>
                    <TableCell className="w-full whitespace-normal">
                      <div className="flex items-center gap-3">
                        <ExerciseMedia name={exercise.name} imagePath={exercise.imagePath} gifPath={exercise.gifPath} />
                        <div className="min-w-0">
                          <p className="font-medium">{exercise.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {exercise.muscleGroup} · {exercise.equipmentType}
                          </p>
                          {exercise.description && <p className="text-xs text-muted-foreground">{exercise.description}</p>}
                          {exercise.observation && <p className="text-xs text-brand">Obs.: {exercise.observation}</p>}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">{series(exercise.series)}</TableCell>
                    <TableCell className="text-center">{exercise.repetitions || "-"}</TableCell>
                    <TableCell className="text-center">{load(exercise.load)}</TableCell>
                    <TableCell className="pr-4 text-center">{rest(exercise.restSeconds)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ol className="divide-y md:hidden">
            {division.exercises.map((exercise, index) => (
              <li key={exercise.id} className="flex flex-col gap-2 p-4">
                <div className="flex items-center gap-3">
                  <ExerciseMedia name={exercise.name} imagePath={exercise.imagePath} gifPath={exercise.gifPath} />
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {index + 1}. {exercise.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {exercise.muscleGroup} · {exercise.equipmentType}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 text-sm">
                  <CardStat label="Séries" value={series(exercise.series)} />
                  <CardStat label="Reps" value={exercise.repetitions || "-"} />
                  <CardStat label="Carga" value={load(exercise.load)} />
                  <CardStat label="Descanso" value={rest(exercise.restSeconds)} />
                </div>
                {exercise.description && <p className="text-xs text-muted-foreground">{exercise.description}</p>}
                {exercise.observation && <p className="text-xs text-brand">Obs.: {exercise.observation}</p>}
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
