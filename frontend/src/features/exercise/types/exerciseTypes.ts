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

export type ExerciseMediaKind = "image" | "gif";

export interface Option {
  id: number;
  name: string;
  isActive?: boolean;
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

export interface CatalogImport {
  muscleGroups: { created: number; updated: number };
  equipmentTypes: { created: number; updated: number };
  exercises: { created: number; updated: number };
}

export interface Catalog {
  muscleGroups: { name: string; description: string }[];
  equipmentTypes: { name: string; description: string }[];
  exercises: { name: string; muscleGroup: string; equipmentType: string; image: string | null; gif: string | null }[];
}
