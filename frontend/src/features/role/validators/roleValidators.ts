import type { RoleFormValues, RolePayload } from "@/features/role/types/roleTypes";

export type RoleFormErrors = Partial<Record<keyof RoleFormValues, string>>;

export function validateRole(values: RoleFormValues): RoleFormErrors {
  const errors: RoleFormErrors = {};
  const name = values.name.trim();

  if (name.length < 2) errors.name = "Informe o nome do perfil.";
  else if (name.length > 255) errors.name = "O nome pode ter até 255 caracteres.";

  return errors;
}

export function toRolePayload(values: RoleFormValues): RolePayload {
  return { name: values.name.trim(), description: values.description.trim() || null, permissionIds: values.permissionIds };
}
