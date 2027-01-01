import "server-only";

import type { Assessment, AssessmentDraft, AssessmentOptions, Option } from "@/features/assessment/types/assessmentTypes";
import { filterAssessments } from "@/features/assessment/utils/assessmentDisplay";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";

async function options(path: string): Promise<Option[]> {
  try {
    return (await apiServer<Option[]>(path)).map(({ id, name, imagePath, isActive }) => (path === "students" ? { id, name, imagePath } : { id, name, isActive }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}

export async function getAssessmentOptions(): Promise<AssessmentOptions> {
  const [students, measurementTypes] = await Promise.all([options("students"), options("measurement-types")]);

  return { students, measurementTypes };
}

export async function getAssessments({ search, students }: { search: string; students: Option[] }): Promise<Assessment[]> {
  const found = filterAssessments(await apiServer<Assessment[]>("assessments"), students, search);
  return found;
}

export async function getAssessmentDrafts(): Promise<AssessmentDraft[]> {
  try {
    return await apiServer<AssessmentDraft[]>("assessments/drafts");
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}
