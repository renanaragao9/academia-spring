import type { MonthlyFeeFormValues, MonthlyFeePayload } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { isIsoDate } from "@/lib/dates";
import { parseDecimal } from "@/lib/numbers";

export type MonthlyFeeFormErrors = Partial<Record<keyof MonthlyFeeFormValues, string>>;

const MAX_AMOUNT = 1_000_000;

function checkAmount(value: string, message: string): string | undefined {
  if (!value.trim()) return undefined;
  const parsed = parseDecimal(value);

  return parsed === null || parsed >= MAX_AMOUNT ? message : undefined;
}

function optionalNumber(value: string): number | null {
  return value.trim() ? parseDecimal(value) : null;
}

export function validateMonthlyFee(values: MonthlyFeeFormValues): MonthlyFeeFormErrors {
  const errors: MonthlyFeeFormErrors = {};

  if (!values.studentId) errors.studentId = "Escolha o aluno.";
  if (!values.planTypeId) errors.planTypeId = "Escolha o plano.";
  if (!values.paymentTypeId) errors.paymentTypeId = "Escolha a forma de pagamento.";
  if (!isIsoDate(values.startDate)) errors.startDate = "Informe o início.";
  if (values.endDate && !isIsoDate(values.endDate)) errors.endDate = "Data inválida.";
  else if (values.endDate && isIsoDate(values.startDate) && values.endDate < values.startDate) errors.endDate = "O fim não pode ser antes do início.";
  if (values.datePayment && !isIsoDate(values.datePayment)) errors.datePayment = "Data inválida.";

  const invalid = "Informe um valor válido (até 999.999,99).";
  errors.fullPayment = checkAmount(values.fullPayment, invalid);
  errors.discountPayment = checkAmount(values.discountPayment, invalid);
  errors.amountPaid = checkAmount(values.amountPaid, invalid);

  if (values.dueDate && !isIsoDate(values.dueDate)) errors.dueDate = "Data inválida.";

  const full = optionalNumber(values.fullPayment);
  const discount = optionalNumber(values.discountPayment);
  if (!errors.discountPayment && full !== null && discount !== null && discount > full) errors.discountPayment = "O desconto não pode ser maior que o valor.";

  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message)) as MonthlyFeeFormErrors;
}

export function toMonthlyFeePayload(values: MonthlyFeeFormValues): MonthlyFeePayload {
  return {
    studentId: Number(values.studentId),
    planTypeId: Number(values.planTypeId),
    paymentTypeId: Number(values.paymentTypeId),
    startDate: values.startDate,
    endDate: values.endDate || null,
    dueDate: values.dueDate || null,
    fullPayment: optionalNumber(values.fullPayment),
    discountPayment: optionalNumber(values.discountPayment),
    datePayment: values.datePayment || null,
    amountPaid: optionalNumber(values.amountPaid),
    status: values.datePayment && values.status === "pending" ? "paid" : values.status,
  };
}
