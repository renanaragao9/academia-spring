import type { MonthlyFee, MonthlyFeePayload } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { api } from "@/lib/api/client";

export const monthlyFeeService = {
  store: (payload: MonthlyFeePayload) => api<MonthlyFee>("monthly-fees", { method: "POST", json: payload }),
  update: (id: number, payload: MonthlyFeePayload) => api<MonthlyFee>(`monthly-fees/${id}`, { method: "PUT", json: payload }),
  pay: (id: number) => api<MonthlyFee>(`monthly-fees/${id}/pay`, { method: "POST" }),
  remove: (id: number) => api<null>(`monthly-fees/${id}`, { method: "DELETE" }),
};
