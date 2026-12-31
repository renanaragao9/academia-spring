import type { DivisionFormValues, Option } from "@/features/training-sheet/types/trainingSheetTypes";
import { newDivision, newExercise } from "@/features/training-sheet/utils/trainingSheetDisplay";

const filled = (division: DivisionFormValues) => Boolean(division.trainingDivisionId) || division.exercises.some((exercise) => exercise.exerciseId);

export function toTemplatePayload(divisions: readonly DivisionFormValues[]): string {
  return JSON.stringify({
    divisions: divisions.filter(filled).map((division) => ({
      trainingDivisionId: division.trainingDivisionId,
      exercises: division.exercises.map(({ exerciseId, series, repetitions, load, restSeconds, observation }) => ({ exerciseId, series, repetitions, load, restSeconds, observation })),
    })),
  });
}

export function fromTemplatePayload(payload: string, options: { trainingDivisions: readonly Option[]; exercises: readonly Option[] }): DivisionFormValues[] {
  const known = (list: readonly Option[], id: string) => (list.some((option) => String(option.id) === id) ? id : "");

  try {
    const { divisions } = JSON.parse(payload) as { divisions: DivisionFormValues[] };

    return divisions.map((division) => ({
      ...newDivision(),
      trainingDivisionId: known(options.trainingDivisions, division.trainingDivisionId),
      exercises: division.exercises.map((exercise) => ({ ...newExercise(), ...exercise, exerciseId: known(options.exercises, exercise.exerciseId) })),
    }));
  } catch {
    return [];
  }
}

export function mergeDivisions(current: readonly DivisionFormValues[], imported: DivisionFormValues[]): DivisionFormValues[] {
  return [...current.filter(filled), ...imported];
}

export const hasContent = (divisions: readonly DivisionFormValues[]) => divisions.some(filled);

export function templateSummary(payload: string): string {
  try {
    const { divisions } = JSON.parse(payload) as { divisions: DivisionFormValues[] };
    const exercises = divisions.reduce((total, division) => total + division.exercises.length, 0);

    return `${divisions.length} ${divisions.length === 1 ? "treino" : "treinos"} · ${exercises} ${exercises === 1 ? "exercício" : "exercícios"}`;
  } catch {
    return "Sem treinos";
  }
}
