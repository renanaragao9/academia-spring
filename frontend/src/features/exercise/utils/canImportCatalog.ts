import { can } from "@/lib/auth/permissions";

export function canImportCatalog(permissions: readonly string[]): boolean {
  return ["exercises", "muscle-groups", "equipment-types"].every((resource) => can(permissions, `${resource}.create`) && can(permissions, `${resource}.update`));
}
