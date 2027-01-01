import "server-only";

import { cache } from "react";

import type { Assessment } from "@/features/assessment/types/assessmentTypes";
import type { Expense } from "@/features/expense/types/expenseTypes";
import type { MonthlyFee } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { overviewStats, type OverviewStats } from "@/features/panel/utils/overview";
import type { Student } from "@/features/student/types/studentTypes";
import type { TrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import type { Session } from "@/lib/auth/authTypes";
import { can } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/requireUser";
import { brazilTodayIso } from "@/lib/dates";

export const getPanelContext = cache(async (): Promise<Session> => requireUser());

async function getRecords<T>(resource: string, permissions: readonly string[]): Promise<T[] | null> {
  if (!can(permissions, `${resource}.view`)) return null;

  try {
    return await apiServer<T[]>(resource);
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return null;
    throw error;
  }
}

export async function getOverviewStats(permissions: readonly string[]): Promise<OverviewStats> {
  const [students, fees, expenses, sheets, assessments] = await Promise.all([
    getRecords<Student>("students", permissions),
    getRecords<MonthlyFee>("monthly-fees", permissions),
    getRecords<Expense>("expenses", permissions),
    getRecords<TrainingSheet>("training-sheets", permissions),
    getRecords<Assessment>("assessments", permissions),
  ]);

  return overviewStats({ students, fees, expenses, sheets, assessments }, brazilTodayIso(new Date()));
}
