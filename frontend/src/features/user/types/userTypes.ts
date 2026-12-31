export interface UserRecord {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  imagePath: string | null;
  status: string | null;
  roleId: number | null;
  isSuperAdmin: boolean;
  lastLoginAt: string | null;
}

export interface RoleOption {
  id: number;
  name: string;
}

export interface UserFormValues {
  name: string;
  email: string;
  phone: string;
  roleId: string;
  password: string;
  isActive: boolean;
}

export const EMPTY_USER_FORM: UserFormValues = { name: "", email: "", phone: "", roleId: "", password: "", isActive: true };

export interface UserPayload {
  name: string;
  email: string;
  phone: string | null;
  roleId: number | null;
  status: "active" | "inactive";
  password?: string;
}
