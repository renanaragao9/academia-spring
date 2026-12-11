import type { RoleOption, UserFormValues, UserRecord } from "@/features/user/types/userTypes";
import { addDaysIso } from "@/lib/dates";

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

export type UserStatFilter = "ativos" | "inativos" | "admins" | "sem-perfil" | "nunca" | "semana";

export const isUserStatFilter = (value: string): value is UserStatFilter => ["ativos", "inativos", "admins", "sem-perfil", "nunca", "semana"].includes(value);

/** Same rules the stat cards count with. `today` is an ISO date (yyyy-mm-dd). */
export function matchesUserStat(user: UserRecord, filter: UserStatFilter, today: string): boolean {
  switch (filter) {
    case "ativos":
      return isUserActive(user);
    case "inativos":
      return !isUserActive(user);
    case "admins":
      return user.isSuperAdmin;
    case "sem-perfil":
      return user.roleId === null && !user.isSuperAdmin;
    case "nunca":
      return user.lastLoginAt === null;
    case "semana":
      return user.lastLoginAt !== null && user.lastLoginAt.slice(0, 10) >= addDaysIso(today, -7);
  }
}

export interface UserStats {
  total: number;
  active: number;
  inactive: number;
  admins: number;
  noRole: number;
  neverLoggedIn: number;
  activeThisWeek: number;
}

export function userStats(users: readonly UserRecord[], today: string): UserStats {
  const count = (filter: UserStatFilter) => users.filter((user) => matchesUserStat(user, filter, today)).length;

  return { total: users.length, active: count("ativos"), inactive: count("inativos"), admins: count("admins"), noRole: count("sem-perfil"), neverLoggedIn: count("nunca"), activeThisWeek: count("semana") };
}
