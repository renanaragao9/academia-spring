export interface Student {
  id: number;
  name: string;
  code: string;
  email: string | null;
  phone: string | null;
  imagePath: string | null;
  gender: string | null;
  birthDate: string | null;
  entryDate: string | null;
  weight: number | null;
  height: number | null;
  isActive: boolean;
  createdAt: string | null;
}

export interface StudentFormValues {
  name: string;
  code: string;
  email: string;
  phone: string;
  gender: string;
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
  gender: "",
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
  gender: string | null;
  birthDate: string | null;
  entryDate: string | null;
  weight: number | null;
  height: number | null;
  password?: string;
  isActive: boolean;
}

export const GENDERS = ["Masculino", "Feminino", "Outro"] as const;
