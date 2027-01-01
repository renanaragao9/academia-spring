import type { Exercise, Option } from "@/features/exercise/types/exerciseTypes";
import type { FullTrainingSheet, SheetSummary } from "@/features/training-sheet/types/trainingSheetTypes";

export interface SheetDetailLookups {
  exercises: Exercise[];
  muscleGroups: Option[];
  equipmentTypes: Option[];
  trainingDivisions: Option[];
}

const nameById = (options: readonly Option[], id: number | undefined) => options.find((option) => option.id === id)?.name ?? "-";

const byOrder = <T extends { order: number | null }>(items: readonly T[]) => [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

export function buildSheetDetail(full: FullTrainingSheet, lookups: SheetDetailLookups) {
  const divisions = byOrder(full.divisions).map((division) => {
    const exercises = byOrder(division.exercises).map((item) => {
      const exercise = lookups.exercises.find((candidate) => candidate.id === item.exerciseId);

      return {
        ...item,
        name: exercise?.name ?? "Exercício removido",
        description: exercise?.description ?? null,
        imagePath: exercise?.imagePath ?? null,
        gifPath: exercise?.gifPath ?? null,
        muscleGroup: nameById(lookups.muscleGroups, exercise?.muscleGroupId),
        equipmentType: nameById(lookups.equipmentTypes, exercise?.equipmentTypeId),
      };
    });

    return {
      id: division.id,
      name: nameById(lookups.trainingDivisions, division.trainingDivisionId),
      exercises,
      series: exercises.reduce((total, exercise) => total + (exercise.series ?? 0), 0),
      muscleGroups: [...new Set(exercises.map((exercise) => exercise.muscleGroup).filter((name) => name !== "-"))],
    };
  });

  const all = divisions.flatMap((division) => division.exercises);
  const seriesByGroup = new Map<string, number>();
  for (const exercise of all) seriesByGroup.set(exercise.muscleGroup, (seriesByGroup.get(exercise.muscleGroup) ?? 0) + (exercise.series ?? 0));

  return {
    divisions,
    totalExercises: all.length,
    totalSeries: divisions.reduce((total, division) => total + division.series, 0),
    muscleSummary: [...seriesByGroup].map(([name, series]) => ({ name, series })).sort((a, b) => b.series - a.series),
  };
}

export function periodStatus(endDate: string | null, today: string): string {
  if (!endDate) return "Sem data de término";

  const days = Math.round((Date.parse(endDate) - Date.parse(today)) / 86_400_000);
  if (days === 0) return "Termina hoje";

  const count = `${Math.abs(days)} ${Math.abs(days) === 1 ? "dia" : "dias"}`;
  return days > 0 ? `Faltam ${count}` : `Venceu há ${count}`;
}

export function sheetSummaries(sheets: readonly FullTrainingSheet[], trainingDivisions: readonly Option[], today: string): Record<number, SheetSummary> {
  return Object.fromEntries(
    sheets.map(({ sheet, divisions }) => [
      sheet.id,
      {
        trainings: byOrder(divisions).map(({ id, trainingDivisionId, exercises }) => ({ id, name: nameById(trainingDivisions, trainingDivisionId), value: `${exercises.length} ${exercises.length === 1 ? "exercício" : "exercícios"}` })),
        deadline: sheet.isActive && sheet.endDate ? periodStatus(sheet.endDate, today) : null,
      },
    ]),
  );
}

export interface SheetOverview {
  current: { name: string; deadline: string; isExpired: boolean; trainings: number; exercises: number; series: number } | null;
  activeCount: number;
}

export function sheetOverview(sheets: readonly FullTrainingSheet[], today: string): SheetOverview {
  const active = sheets.filter(({ sheet }) => sheet.isActive).sort((a, b) => (b.sheet.endDate ?? "9999").localeCompare(a.sheet.endDate ?? "9999"));
  const current = active[0];
  if (!current) return { current: null, activeCount: 0 };

  const { sheet, divisions } = current;
  const exercises = divisions.flatMap((division) => division.exercises);

  return {
    current: {
      name: sheet.name,
      deadline: periodStatus(sheet.endDate, today),
      isExpired: sheet.endDate !== null && sheet.endDate < today,
      trainings: divisions.length,
      exercises: exercises.length,
      series: exercises.reduce((total, exercise) => total + (exercise.series ?? 0), 0),
    },
    activeCount: active.length,
  };
}
