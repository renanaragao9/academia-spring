import "server-only";

import type { MonthlyFee, MonthlyFeeOptions, Option } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { filterMonthlyFees } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { ApiError } from "@/lib/api/errors";
import { apiServer } from "@/lib/api/server";

async function options(path: string): Promise<Option[]> {
  try {
    return (await apiServer<Option[]>(path)).map(({ id, name, imagePath }) => (path === "students" ? { id, name, imagePath } : { id, name }));
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return [];
    throw error;
  }
}

export async function getMonthlyFeeOptions(): Promise<MonthlyFeeOptions> {
  const [students, planTypes, paymentTypes] = await Promise.all([options("students"), options("plan-types"), options("payment-types")]);

  return { students, planTypes, paymentTypes };
}

export async function getMonthlyFees({ search, students }: { search: string; students: Option[] }): Promise<MonthlyFee[]> {
  const found = filterMonthlyFees(await apiServer<MonthlyFee[]>("monthly-fees"), students, search);
  return found;
}
