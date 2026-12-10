export interface MuscleGroup {
  id: number;
  name: string;
  description: string | null;
  isActive: boolean;
}

export interface MuscleGroupFormValues {
  name: string;
  description: string;
  isActive: boolean;
}

export const EMPTY_MUSCLE_GROUP_FORM: MuscleGroupFormValues = { name: "", description: "", isActive: true };

export interface MuscleGroupPayload {
  name: string;
  description: string | null;
  isActive: boolean;
}
