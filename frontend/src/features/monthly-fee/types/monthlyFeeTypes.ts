export interface MonthlyFee {
  id: number;
  status: string;
  overdue: boolean;
  datePayment: string | null;
  startDate: string;
  endDate: string;
  dueDate: string;
  fullPayment: number;
  discountPayment: number | null;
  amountPaid: number | null;
  studentId: number;
  paymentTypeId: number;
  planTypeId: number;
}

export interface Option {
  id: number;
  name: string;
  imagePath?: string | null;
  isActive?: boolean;
}

export interface PlanOption extends Option {
  periodDays: number | null;
  amountBase: number | null;
}

export interface MonthlyFeeFormValues {
  studentId: string;
  planTypeId: string;
  paymentTypeId: string;
  startDate: string;
  endDate: string;
  dueDate: string;
  fullPayment: string;
  discountPayment: string;
  datePayment: string;
  amountPaid: string;
  status: string;
}

export const EMPTY_MONTHLY_FEE_FORM: MonthlyFeeFormValues = {
  studentId: "",
  planTypeId: "",
  paymentTypeId: "",
  startDate: "",
  endDate: "",
  dueDate: "",
  fullPayment: "",
  discountPayment: "",
  datePayment: "",
  amountPaid: "",
  status: "pending",
};

export interface MonthlyFeePayload {
  studentId: number;
  planTypeId: number;
  paymentTypeId: number;
  startDate: string;
  endDate: string | null;
  dueDate: string | null;
  fullPayment: number | null;
  discountPayment: number | null;
  datePayment: string | null;
  amountPaid: number | null;
  status: string;
}

export const MONTHLY_FEE_STATUSES = [
  { value: "pending", label: "Pendente" },
  { value: "paid", label: "Paga" },
  { value: "canceled", label: "Cancelada" },
] as const;

export interface MonthlyFeeOptions {
  students: Option[];
  planTypes: PlanOption[];
  paymentTypes: Option[];
}
