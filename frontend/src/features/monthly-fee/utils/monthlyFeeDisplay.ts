import { MONTHLY_FEE_STATUSES, type MonthlyFee, type MonthlyFeeFormValues, type Option, type PlanOption } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { addDaysIso, isIsoDate } from "@/lib/dates";
import { parseDecimal, toDecimalInput } from "@/lib/numbers";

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
    dueDate: fee.dueDate,
    fullPayment: decimal(fee.fullPayment),
    discountPayment: decimal(fee.discountPayment),
    datePayment: fee.datePayment ?? "",
    amountPaid: decimal(fee.amountPaid),
    status: fee.status,
  };
}

export function withPlanDates(values: MonthlyFeeFormValues, plans: readonly PlanOption[], today: string): MonthlyFeeFormValues {
  const plan = plans.find((option) => String(option.id) === values.planTypeId);
  if (!plan) return values;

  const startDate = values.startDate || today;
  if (!plan.periodDays || !isIsoDate(startDate)) return { ...values, startDate };

  return { ...values, startDate, endDate: addDaysIso(startDate, plan.periodDays) };
}

export function withPlanAmount(values: MonthlyFeeFormValues, plans: readonly PlanOption[]): MonthlyFeeFormValues {
  const amount = plans.find((option) => String(option.id) === values.planTypeId)?.amountBase ?? null;
  return amount === null ? values : { ...values, fullPayment: decimal(amount) };
}

function netInput(values: MonthlyFeeFormValues): string {
  const full = parseDecimal(values.fullPayment);
  const discount = values.discountPayment.trim() ? parseDecimal(values.discountPayment) : 0;
  if (full === null || discount === null || discount > full) return "";

  return toDecimalInput(Math.round((full - discount) * 100) / 100);
}

export function withNetPaid(previous: MonthlyFeeFormValues, next: MonthlyFeeFormValues): MonthlyFeeFormValues {
  const isAutomatic = !next.amountPaid.trim() || parseDecimal(next.amountPaid) === parseDecimal(netInput(previous));
  if (!isAutomatic) return next;

  return { ...next, amountPaid: next.status === "paid" ? netInput(next) : "" };
}

export function filterMonthlyFees(fees: readonly MonthlyFee[], students: readonly Option[], search: string): MonthlyFee[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...fees];

  return fees.filter((fee) => optionName(students, fee.studentId).toLowerCase().includes(term));
}

export interface MonthlyFeeStats {
  overdueCount: number;
  overdueAmount: number;
  pendingCount: number;
  dueSoonCount: number;
  toReceiveAmount: number;
  paidMonthCount: number;
  receivedMonthAmount: number;
}

const owed = (fee: MonthlyFee) => fee.fullPayment - (fee.discountPayment ?? 0);

export type FeeStatFilter = "atrasadas" | "vencendo" | "pendentes" | "pagas-mes";

export const isFeeStatFilter = (value: string): value is FeeStatFilter => ["atrasadas", "vencendo", "pendentes", "pagas-mes"].includes(value);

export function matchesFeeStat(fee: MonthlyFee, filter: FeeStatFilter, today: string): boolean {
  const open = fee.status === "pending";

  switch (filter) {
    case "atrasadas":
      return open && fee.overdue;
    case "vencendo":
      return open && !fee.overdue && fee.dueDate >= today && fee.dueDate <= addDaysIso(today, 7);
    case "pendentes":
      return open;
    case "pagas-mes":
      return fee.status === "paid" && Boolean(fee.datePayment?.startsWith(today.slice(0, 7)));
  }
}

export function monthlyFeeStats(fees: readonly MonthlyFee[], today: string): MonthlyFeeStats {
  const sum = (filter: FeeStatFilter, amount: (fee: MonthlyFee) => number) => fees.filter((fee) => matchesFeeStat(fee, filter, today)).reduce((total, fee) => total + amount(fee), 0);
  const count = (filter: FeeStatFilter) => fees.filter((fee) => matchesFeeStat(fee, filter, today)).length;

  return {
    overdueCount: count("atrasadas"),
    overdueAmount: sum("atrasadas", owed),
    pendingCount: count("pendentes"),
    dueSoonCount: count("vencendo"),
    toReceiveAmount: sum("pendentes", owed),
    paidMonthCount: count("pagas-mes"),
    receivedMonthAmount: sum("pagas-mes", (fee) => fee.amountPaid ?? owed(fee)),
  };
}

export interface FeeSummary {
  paidCount: number;
  paidAmount: number;
  openCount: number;
  openAmount: number;
  overdueAmount: number;
  next: { dueDate: string; amount: number } | null;
}

export function feeSummary(fees: readonly MonthlyFee[], today: string): FeeSummary {
  const paid = fees.filter((fee) => fee.status === "paid");
  const next = fees.filter((fee) => fee.status === "pending" && fee.dueDate >= today).sort((a, b) => a.dueDate.localeCompare(b.dueDate))[0];
  const { pendingCount, toReceiveAmount, overdueAmount } = monthlyFeeStats(fees, today);

  return {
    paidCount: paid.length,
    paidAmount: paid.reduce((total, fee) => total + (fee.amountPaid ?? owed(fee)), 0),
    openCount: pendingCount,
    openAmount: toReceiveAmount,
    overdueAmount,
    next: next ? { dueDate: next.dueDate, amount: owed(next) } : null,
  };
}
