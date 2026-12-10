export interface TrainingDivision {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface TrainingDivisionFormValues {
  name: string;
  description: string;
  isActive: boolean;
}

export const EMPTY_TRAINING_DIVISION_FORM: TrainingDivisionFormValues = { name: "", description: "", isActive: true };

export interface TrainingDivisionPayload {
  name: string;
  description: string | null;
  isActive: boolean;
}
