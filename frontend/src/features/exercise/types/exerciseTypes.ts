export interface Exercise {
  id: number;
  name: string;
  description: string | null;
  imagePath: string | null;
  gifPath: string | null;
  videoPath: string | null;
  isActive: boolean;
  equipmentTypeId: number;
  muscleGroupId: number;
}

export interface Option {
  id: number;
  name: string;
}

export interface ExerciseFormValues {
  name: string;
  description: string;
  muscleGroupId: string;
  equipmentTypeId: string;
  videoPath: string;
  isActive: boolean;
}

export const EMPTY_EXERCISE_FORM: ExerciseFormValues = { name: "", description: "", muscleGroupId: "", equipmentTypeId: "", videoPath: "", isActive: true };

export interface ExercisePayload {
  name: string;
  description: string | null;
  muscleGroupId: number;
  equipmentTypeId: number;
  videoPath: string | null;
  isActive: boolean;
}
