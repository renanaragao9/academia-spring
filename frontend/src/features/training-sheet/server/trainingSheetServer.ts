import "server-only";

import type { Option, SheetDraft, SheetTemplate, TrainingSheet, TrainingSheetOptions } from "@/features/training-sheet/types/trainingSheetTypes";
import { filterTrainingSheets } from "@/features/training-sheet/utils/trainingSheetDisplay";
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

export async function getTrainingSheetOptions(): Promise<TrainingSheetOptions> {
  const [students, trainingDivisions, exercises] = await Promise.all([options("students"), options("training-divisions"), options("exercises")]);

  return { students, trainingDivisions, exercises };
}

export async function getTrainingSheetTemplates(): Promise<SheetTemplate[]> {
  return apiServer<SheetTemplate[]>("training-sheets/templates");
}

export async function getTrainingSheets({ search, students }: { search: string; students: Option[] }): Promise<TrainingSheet[]> {
  const found = filterTrainingSheets(await apiServer<TrainingSheet[]>("training-sheets"), students, search);
  return found;
}

export async function getTrainingSheetDrafts(): Promise<SheetDraft[]> {
  try {
    return await apiServer<SheetDraft[]>("training-sheets/drafts");
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}
