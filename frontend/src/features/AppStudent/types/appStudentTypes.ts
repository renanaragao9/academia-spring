import type { PublicCompany } from "@/features/landing/types/landingTypes";
import type { TabletSheet, TabletStudent } from "@/features/tablet/types/tabletTypes";

export interface AppStudent {
  email: string;
  phone: string | null;
  company: PublicCompany;
  student: TabletStudent;
  payments: AppStudentPayment[];
  pastSheets: TabletSheet[];
}

export interface AppStudentPayment {
  id: number;
  planName: string;
  paymentTypeName: string;
  status: string;
  overdue: boolean;
  startDate: string;
  endDate: string;
  dueDate: string;
  datePayment: string | null;
  amount: number;
}

export interface AppStudentCompany {
  id: number;
  name: string;
}

export interface AppStudentLoginResult {
  companies: AppStudentCompany[];
}
