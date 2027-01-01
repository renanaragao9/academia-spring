import "server-only";

import { connection } from "next/server";
import { cache } from "react";

import type { Assessment } from "@/features/assessment/types/assessmentTypes";
import type { Expense } from "@/features/expense/types/expenseTypes";
import type { MonthlyFee } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { overviewStats } from "@/features/panel/utils/overview";
import type { Student } from "@/features/student/types/studentTypes";
import type { TrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import type { StudentUsageReport } from "@/features/usage/types/usageTypes";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";
import type { Session } from "@/lib/auth/authTypes";
import { can } from "@/lib/auth/permissions";
import { requireUser } from "@/lib/auth/requireUser";
import { addDaysIso, brazilTodayIso } from "@/lib/dates";

export const getPanelContext = cache(async (): Promise<Session> => {
  await connection();

  return requireUser();
});

async function getRecords<T>(resource: string, permissions: readonly string[]): Promise<T[] | null> {
  if (!can(permissions, `${resource}.view`)) return null;

  try {
    return await apiServer<T[]>(resource);
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return null;
    throw error;
  }
}

export async function getOverview(permissions: readonly string[]) {
  const [students, fees, expenses, sheets, assessments] = await Promise.all([
    getRecords<Student>("students", permissions),
    getRecords<MonthlyFee>("monthly-fees", permissions),
    getRecords<Expense>("expenses", permissions),
    getRecords<TrainingSheet>("training-sheets", permissions),
    getRecords<Assessment>("assessments", permissions),
  ]);

  const records = { students, fees, expenses, sheets, assessments };
  const today = brazilTodayIso(new Date());
  const attendance = can(permissions, "reports.view") ? await apiServer<StudentUsageReport>("reports/students", { query: { from: addDaysIso(today, -13), to: today } }) : null;

  return { records, stats: overviewStats(records, today), attendance, today };
}
