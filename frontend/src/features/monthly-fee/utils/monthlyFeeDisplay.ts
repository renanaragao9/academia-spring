import { MONTHLY_FEE_STATUSES, type MonthlyFee, type MonthlyFeeFormValues, type Option } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { toDecimalInput } from "@/lib/numbers";

export function optionName(options: readonly Option[], id: number): string {
  return options.find((option) => option.id === id)?.name ?? "-";
}

export function statusLabel(fee: Pick<MonthlyFee, "status" | "overdue">): string {
  if (fee.overdue && fee.status !== "paid") return "Atrasada";
  return MONTHLY_FEE_STATUSES.find((status) => status.value === fee.status)?.label ?? fee.status;
}

export function formatIsoDate(value: string | null): string {
  if (!value) return "-";
  const [year, month, day] = value.split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function decimal(value: number | null): string {
  return value === null ? "" : toDecimalInput(value);
}

export function monthlyFeeToForm(fee: MonthlyFee): MonthlyFeeFormValues {
  return {
    studentId: String(fee.studentId),
    planTypeId: String(fee.planTypeId),
    paymentTypeId: String(fee.paymentTypeId),
    startDate: fee.startDate,
    endDate: fee.endDate,
    fullPayment: decimal(fee.fullPayment),
    discountPayment: decimal(fee.discountPayment),
    datePayment: fee.datePayment ?? "",
    amountPaid: decimal(fee.amountPaid),
    status: fee.status,
  };
}

export function filterMonthlyFees(fees: readonly MonthlyFee[], students: readonly Option[], search: string): MonthlyFee[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...fees];

  return fees.filter((fee) => optionName(students, fee.studentId).toLowerCase().includes(term));
}
