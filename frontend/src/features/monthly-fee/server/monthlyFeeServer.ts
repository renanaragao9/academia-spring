import "server-only";

import type { MonthlyFee, MonthlyFeeOptions, Option, PlanOption } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { filterMonthlyFees } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";

async function options<T extends Option>(path: string, pick: (option: T) => T): Promise<T[]> {
  try {
    return (await apiServer<T[]>(path)).map(pick);
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}

export async function getMonthlyFeeOptions(): Promise<MonthlyFeeOptions> {
  const [students, planTypes, paymentTypes] = await Promise.all([
    options<Option>("students", ({ id, name, imagePath }) => ({ id, name, imagePath })),
    options<PlanOption>("plan-types", ({ id, name, periodDays, amountBase }) => ({ id, name, periodDays, amountBase })),
    options<Option>("payment-types", ({ id, name }) => ({ id, name })),
  ]);

  return { students, planTypes, paymentTypes };
}

export async function getMonthlyFees({ search, students }: { search: string; students: Option[] }): Promise<MonthlyFee[]> {
  const found = filterMonthlyFees(await apiServer<MonthlyFee[]>("monthly-fees"), students, search);
  return found;
}
