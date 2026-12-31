import type { PublicCompany } from "@/features/landing/types/landingTypes";
import type { TabletStudent } from "@/features/tablet/types/tabletTypes";

export interface AppStudent {
  email: string;
  phone: string | null;
  company: PublicCompany;
  student: TabletStudent;
}

export interface AppStudentCompany {
  id: number;
  name: string;
}

export interface AppStudentLoginResult {
  companies: AppStudentCompany[];
}
