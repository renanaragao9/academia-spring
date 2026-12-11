import type { DivisionFormValues, ExerciseFormValues, FullTrainingSheet, SheetDraft, Option, TrainingSheet, TrainingSheetFormValues } from "@/features/training-sheet/types/trainingSheetTypes";
import { addDaysIso } from "@/lib/dates";
import { toDecimalInput } from "@/lib/numbers";

let counter = 0;

function nextKey(prefix: string): string {
  counter += 1;
  return `${prefix}-${counter}`;
}

export function newExercise(): ExerciseFormValues {
  return { key: nextKey("exercise"), id: null, exerciseId: "", series: "", repetitions: "", load: "", restSeconds: "", observation: "" };
}

export function newDivision(): DivisionFormValues {
  return { key: nextKey("division"), id: null, trainingDivisionId: "", exercises: [newExercise()] };
}

export const emptyTrainingSheetForm = (): TrainingSheetFormValues => ({ studentId: "", name: "", startDate: "", endDate: "", isActive: true, divisions: [newDivision()] });

export function optionName(options: readonly Option[], id: number): string {
  return options.find((option) => option.id === id)?.name ?? "-";
}

export function formatIsoDate(value: string | null): string {
  if (!value) return "-";
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

const text = (value: number | null) => (value === null ? "" : String(value));

export function trainingSheetToForm(full: FullTrainingSheet): TrainingSheetFormValues {
  const { sheet, divisions } = full;

  return {
    studentId: String(sheet.studentId),
    name: sheet.name,
    startDate: sheet.startDate ?? "",
    endDate: sheet.endDate ?? "",
    isActive: sheet.isActive,
    divisions: divisions.length
      ? [...divisions]
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
          .map((division) => ({
            key: nextKey("division"),
            id: division.id,
            trainingDivisionId: String(division.trainingDivisionId),
            exercises: [...division.exercises]
              .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
              .map((exercise) => ({
                key: nextKey("exercise"),
                id: exercise.id,
                exerciseId: String(exercise.exerciseId),
                series: text(exercise.series),
                repetitions: exercise.repetitions ?? "",
                load: exercise.load === null ? "" : toDecimalInput(exercise.load),
                restSeconds: text(exercise.restSeconds),
                observation: exercise.observation ?? "",
              })),
          }))
      : [newDivision()],
  };
}

export function filterTrainingSheets(sheets: readonly TrainingSheet[], students: readonly Option[], search: string): TrainingSheet[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...sheets];

  return sheets.filter((sheet) => sheet.name.toLowerCase().includes(term) || optionName(students, sheet.studentId).toLowerCase().includes(term));
}

export function draftToForm(draft: SheetDraft): TrainingSheetFormValues {
  try {
    return JSON.parse(draft.payload) as TrainingSheetFormValues;
  } catch {
    return emptyTrainingSheetForm();
  }
}

export type SheetStatFilter = "ativas" | "inativas" | "vencendo" | "vencidas" | "novas-mes" | "sem-fim";

export const isSheetStatFilter = (value: string): value is SheetStatFilter => ["ativas", "inativas", "vencendo", "vencidas", "novas-mes", "sem-fim"].includes(value);

/** Same rules the stat cards count with. `today` is an ISO date (yyyy-mm-dd); only active sheets expire. */
export function matchesSheetStat(sheet: TrainingSheet, filter: SheetStatFilter, today: string): boolean {
  switch (filter) {
    case "ativas":
      return sheet.isActive;
    case "inativas":
      return !sheet.isActive;
    case "vencendo":
      return sheet.isActive && sheet.endDate !== null && sheet.endDate >= today && sheet.endDate <= addDaysIso(today, 7);
    case "vencidas":
      return sheet.isActive && sheet.endDate !== null && sheet.endDate < today;
    case "novas-mes":
      return Boolean(sheet.startDate?.startsWith(today.slice(0, 7)));
    case "sem-fim":
      return sheet.isActive && sheet.endDate === null;
  }
}

export interface SheetStats {
  total: number;
  active: number;
  inactive: number;
  expiringSoon: number;
  expired: number;
  newThisMonth: number;
  noEnd: number;
}

export function sheetStats(sheets: readonly TrainingSheet[], today: string): SheetStats {
  const count = (filter: SheetStatFilter) => sheets.filter((sheet) => matchesSheetStat(sheet, filter, today)).length;

  return { total: sheets.length, active: count("ativas"), inactive: count("inativas"), expiringSoon: count("vencendo"), expired: count("vencidas"), newThisMonth: count("novas-mes"), noEnd: count("sem-fim") };
}
