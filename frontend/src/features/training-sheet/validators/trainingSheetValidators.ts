import type { DivisionPayload, ExerciseFormValues, SheetPayload, TrainingSheetFormValues } from "@/features/training-sheet/types/trainingSheetTypes";
import { isIsoDate } from "@/lib/dates";
import { parseDecimal } from "@/lib/numbers";

export interface TrainingSheetFormErrors {
  studentId?: string;
  name?: string;
  endDate?: string;
  divisions?: string;
  divisionRows: Record<string, string>;
  exerciseRows: Record<string, { exerciseId?: string; series?: string; load?: string; restSeconds?: string }>;
}

const MAX_SHORT = 32767;

function isShort(value: string): boolean {
  return /^\d+$/.test(value.trim()) && Number(value) <= MAX_SHORT;
}

function validateExercise(exercise: ExerciseFormValues): { exerciseId?: string; series?: string; load?: string; restSeconds?: string } {
  const errors: { exerciseId?: string; series?: string; load?: string; restSeconds?: string } = {};
  if (!exercise.exerciseId) errors.exerciseId = "Escolha o exercício.";
  if (exercise.series.trim() && !isShort(exercise.series)) errors.series = "Número inteiro.";
  if (exercise.restSeconds.trim() && !isShort(exercise.restSeconds)) errors.restSeconds = "Número inteiro.";
  if (exercise.load.trim()) {
    const load = parseDecimal(exercise.load);
    if (load === null || load >= 10_000) errors.load = "Carga inválida.";
  }

  return errors;
}

export function validateTrainingSheet(values: TrainingSheetFormValues): TrainingSheetFormErrors {
  const errors: TrainingSheetFormErrors = { divisionRows: {}, exerciseRows: {} };

  if (!values.studentId) errors.studentId = "Escolha o aluno.";
  if (!values.name.trim()) errors.name = "Informe o nome da ficha.";
  if (values.startDate && values.endDate && (!isIsoDate(values.endDate) || values.endDate < values.startDate)) errors.endDate = "O fim não pode ser antes do início.";
  if (values.divisions.length === 0) errors.divisions = "Inclua ao menos uma divisão.";

  for (const division of values.divisions) {
    if (!division.trainingDivisionId) errors.divisionRows[division.key] = "Escolha a divisão.";
    for (const exercise of division.exercises) {
      const found = validateExercise(exercise);
      if (Object.keys(found).length > 0) errors.exerciseRows[exercise.key] = found;
    }
  }

  return errors;
}

export function validateTemplate(name: string, divisions: TrainingSheetFormValues["divisions"]): TrainingSheetFormErrors {
  const errors = validateTrainingSheet({ studentId: "-", name, startDate: "", endDate: "", isActive: true, divisions });
  if (errors.name) errors.name = "Informe o nome do modelo.";

  return errors;
}

export function hasErrors(errors: TrainingSheetFormErrors): boolean {
  return Boolean(errors.studentId || errors.name || errors.endDate || errors.divisions || Object.keys(errors.divisionRows).length > 0 || Object.keys(errors.exerciseRows).length > 0);
}

export function toSheetPayload(values: TrainingSheetFormValues): SheetPayload {
  return { studentId: Number(values.studentId), name: values.name.trim(), startDate: values.startDate || null, endDate: values.endDate || null, isActive: values.isActive };
}

const optionalInt = (value: string): number | null => (value.trim() ? Number(value) : null);

export function toDivisionPayloads(values: TrainingSheetFormValues): DivisionPayload[] {
  return values.divisions.map((division, divisionIndex) => ({
    id: division.id,
    trainingDivisionId: Number(division.trainingDivisionId),
    order: divisionIndex + 1,
    exercises: division.exercises.map((exercise, exerciseIndex) => ({
      id: exercise.id,
      exerciseId: Number(exercise.exerciseId),
      series: optionalInt(exercise.series),
      repetitions: exercise.repetitions.trim() || null,
      load: exercise.load.trim() ? parseDecimal(exercise.load) : null,
      restSeconds: optionalInt(exercise.restSeconds),
      observation: exercise.observation.trim() || null,
      order: exerciseIndex + 1,
    })),
  }));
}
