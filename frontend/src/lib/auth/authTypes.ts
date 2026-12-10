export interface AuthUser {
  id: number;
  name: string;
  email: string;
}

export interface Company {
  id: number;
  name: string;
  slug: string;
}

export interface Session {
  user: AuthUser;
  company: Company | null;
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
