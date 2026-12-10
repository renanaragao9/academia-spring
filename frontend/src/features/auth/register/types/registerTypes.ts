export interface RegisterValues {
  name: string;
  companyName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export const EMPTY_REGISTER: RegisterValues = { name: "", companyName: "", email: "", password: "", confirmPassword: "" };
