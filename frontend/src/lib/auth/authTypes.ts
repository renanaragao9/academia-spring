export interface AuthUser {
  id: number;
  name: string;
  email: string;
  imagePath: string | null;
}

export interface Company {
  id: number;
  name: string;
  slug: string;
  imagePath: string | null;
}

export interface Session {
  user: AuthUser;
  company: Company | null;
  primaryColor: string | null;
  city: string | null;
  state: string | null;
  superAdmin: boolean;
  permissions: string[];
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  companyName: string;
}
