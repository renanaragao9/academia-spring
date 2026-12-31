import type { PublicCompany } from "@/features/landing/types/landingTypes";

export interface TabletDevice {
  id: number;
  name: string;
  lastUsedAt: string | null;
  createdAt: string;
}

export type TabletHome = { status: "ready"; company: PublicCompany } | { status: "inactive" } | { status: "unavailable"; message: string };

export interface TabletProfile {
  name: string;
  code: string;
  imagePath: string | null;
  goal: string | null;
  birthDate: string | null;
  entryDate: string | null;
  weight: number | null;
  height: number | null;
  responsibleName: string | null;
}

export interface TabletPlan {
  planTypeId: number;
  name: string;
  startDate: string;
  endDate: string;
  dueDate: string;
  paid: boolean;
  overdue: boolean;
}

export interface TabletExercise {
  id: number;
  name: string;
  description: string | null;
  muscleGroup: string;
  equipmentType: string;
  imagePath: string | null;
  gifPath: string | null;
  series: number;
  repetitions: string;
  load: number | null;
  restSeconds: number | null;
  observation: string | null;
}

export interface TabletDivision {
  id: number;
  name: string;
  exercises: TabletExercise[];
}

export interface TabletSheet {
  id: number;
  name: string;
  startDate: string | null;
  endDate: string | null;
  divisions: TabletDivision[];
}

export interface TabletMeasure {
  measurementTypeId: number;
  name: string;
  value: number;
  unit: string | null;
}

export interface TabletAssessment {
  id: number;
  name: string | null;
  date: string;
  measures: TabletMeasure[];
}

export interface TabletStudent {
  profile: TabletProfile;
  checkIns: string[];
  plan: TabletPlan | null;
  sheets: TabletSheet[];
  assessments: TabletAssessment[];
}

export type DoneSeries = Record<number, number>;
