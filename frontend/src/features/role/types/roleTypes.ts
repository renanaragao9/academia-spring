export interface Role {
  id: number;
  name: string;
  description: string | null;
  permissionIds: number[];
}

export interface Permission {
  id: number;
  code: string;
  group: string;
}

export interface RoleFormValues {
  name: string;
  description: string;
  permissionIds: number[];
}

export const EMPTY_ROLE_FORM: RoleFormValues = { name: "", description: "", permissionIds: [] };

export interface RolePayload {
  name: string;
  description: string | null;
  permissionIds: number[];
}
