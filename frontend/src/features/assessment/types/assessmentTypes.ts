export interface Assessment {
  id: number;
  name: string | null;
  observations: string | null;
  startDate: string | null;
  endDate: string | null;
  isActive: boolean;
  studentId: number;
}

export interface AssessmentItem {
  id: number;
  unit: string | null;
  notes: string | null;
  value: number;
  order: number | null;
  measurementTypeId: number;
}

export interface FullAssessment {
  assessment: Assessment;
  items: AssessmentItem[];
}

export interface Option {
  id: number;
  name: string;
  imagePath?: string | null;
}

export interface AssessmentOptions {
  students: Option[];
  measurementTypes: Option[];
}

export interface ItemFormValues {
  key: string;
  id: number | null;
  measurementTypeId: string;
  value: string;
  unit: string;
  notes: string;
}

export interface AssessmentFormValues {
  studentId: string;
  name: string;
  startDate: string;
  endDate: string;
  observations: string;
  isActive: boolean;
  items: ItemFormValues[];
}

export interface ItemPayload {
  measurementTypeId: number;
  value: number;
  unit: string | null;
  notes: string | null;
  order: number;
}

export interface AssessmentPayload {
  studentId: number;
  name: string | null;
  startDate: string | null;
  endDate: string | null;
  observations: string | null;
  isActive: boolean;
}

export interface ItemWithId extends ItemPayload {
  id: number | null;
}
