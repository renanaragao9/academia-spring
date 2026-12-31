export interface Student {
  id: number;
  name: string;
  code: string;
  email: string | null;
  phone: string | null;
  imagePath: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  gender: string | null;
  goal: string | null;
  birthDate: string | null;
  entryDate: string | null;
  weight: number | null;
  height: number | null;
  isActive: boolean;
  createdAt: string | null;
  lastCheckInAt: string | null;
}

export interface CheckIn {
  id: number;
  studentId: number;
  createdAt: string;
}

export interface StudentFormValues {
  name: string;
  code: string;
  email: string;
  phone: string;
  emergencyContactName: string;
  emergencyContactPhone: string;
  gender: string;
  goal: string;
  birthDate: string;
  entryDate: string;
  weight: string;
  height: string;
  password: string;
  isActive: boolean;
}

export const EMPTY_STUDENT_FORM: StudentFormValues = {
  name: "",
  code: "",
  email: "",
  phone: "",
  emergencyContactName: "",
  emergencyContactPhone: "",
  gender: "",
  goal: "",
  birthDate: "",
  entryDate: "",
  weight: "",
  height: "",
  password: "",
  isActive: true,
};

export interface StudentPayload {
  name: string;
  code: string;
  email: string | null;
  phone: string | null;
  emergencyContactName: string | null;
  emergencyContactPhone: string | null;
  gender: string | null;
  goal: string | null;
  birthDate: string | null;
  entryDate: string | null;
  weight: number | null;
  height: number | null;
  password?: string;
  isActive: boolean;
}

export const GENDERS = ["Masculino", "Feminino", "Outro"] as const;

export const GOALS = ["Emagrecer", "Ganhar massa muscular", "Condicionamento físico", "Saúde e bem-estar", "Reabilitação"] as const;
