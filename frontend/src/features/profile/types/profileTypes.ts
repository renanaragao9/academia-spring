export interface Profile {
  name: string;
  email: string;
  phone: string | null;
  imagePath: string | null;
  roleName: string | null;
  companyName: string | null;
  lastLoginAt: string | null;
}

export interface PasswordFormValues {
  currentPassword: string;
  newPassword: string;
  confirmation: string;
}

export const EMPTY_PASSWORD_FORM: PasswordFormValues = { currentPassword: "", newPassword: "", confirmation: "" };
