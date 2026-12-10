import type { RoleOption, UserFormValues, UserRecord } from "@/features/user/types/userTypes";

export function isUserActive(user: UserRecord): boolean {
  return user.status !== "inactive";
}

export function formatLastLogin(iso: string | null): string {
  return iso ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(iso)) : "Nunca";
}

export function roleName(roles: readonly RoleOption[], roleId: number | null): string {
  return roles.find((role) => role.id === roleId)?.name ?? "-";
}

export function userToForm(user: UserRecord): UserFormValues {
  return { name: user.name, email: user.email, phone: user.phone ?? "", roleId: user.roleId === null ? "" : String(user.roleId), password: "", isActive: isUserActive(user) };
}

export function filterUsers(users: readonly UserRecord[], search: string): UserRecord[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...users];

  return users.filter((user) => user.name.toLowerCase().includes(term) || user.email.toLowerCase().includes(term));
}
