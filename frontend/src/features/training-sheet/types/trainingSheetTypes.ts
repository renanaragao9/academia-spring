export interface TrainingSheet {
  id: number;
  name: string;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
  studentId: number;
}

export interface SheetExercise {
  id: number;
  repetitions: string | null;
  observation: string | null;
  load: number | null;
  restSeconds: number | null;
  series: number | null;
  order: number | null;
  exerciseId: number;
}

export interface SheetDivision {
  id: number;
  order: number | null;
  trainingDivisionId: number;
  exercises: SheetExercise[];
}

export interface SheetSummary {
  trainings: { id: number; name: string; value: string }[];
  deadline: string | null;
}

export interface FullTrainingSheet {
  sheet: TrainingSheet;
  divisions: SheetDivision[];
}

export interface Option {
  id: number;
  name: string;
  imagePath?: string | null;
  isActive?: boolean;
}

export interface TrainingSheetOptions {
  students: Option[];
  trainingDivisions: Option[];
  exercises: Option[];
}

export interface ExerciseFormValues {
  key: string;
  id: number | null;
  exerciseId: string;
  series: string;
  repetitions: string;
  load: string;
  restSeconds: string;
  observation: string;
}

export interface DivisionFormValues {
  key: string;
  id: number | null;
  trainingDivisionId: string;
  exercises: ExerciseFormValues[];
}

export interface TrainingSheetFormValues {
  studentId: string;
  name: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  divisions: DivisionFormValues[];
}

export interface SheetPayload {
  studentId: number;
  name: string;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
}

export interface ExercisePayload {
  id: number | null;
  exerciseId: number;
  series: number | null;
  repetitions: string | null;
  load: number | null;
  restSeconds: number | null;
  observation: string | null;
  order: number;
}

export interface DivisionPayload {
  id: number | null;
  trainingDivisionId: number;
  order: number;
  exercises: ExercisePayload[];
}

export interface SheetDraft {
  id: number;
  name: string | null;
  studentId: number | null;
  payload: string;
  updatedAt: string;
}

export interface SheetTemplate {
  id: number;
  name: string;
  payload: string;
}
