import { describe, expect, it } from "vitest";

import { EMPTY_USER_FORM, type UserRecord } from "@/features/user/types/userTypes";
import { filterUsers, isUserActive, roleName, userStats } from "@/features/user/utils/userDisplay";
import { toUserPayload, validateUser } from "@/features/user/validators/userValidators";

const user = (name: string, email: string, status: string | null = "active"): UserRecord => ({ id: 1, name, email, phone: null, imagePath: null, status, roleId: 2, isSuperAdmin: false, lastLoginAt: null });

describe("validateUser", () => {
  const valid = { ...EMPTY_USER_FORM, name: "Ana", email: "ana@x.com", password: "12345678" };

  it("aceita dados válidos", () => {
    expect(validateUser(valid, false)).toEqual({});
  });

  it("exige nome, e-mail e senha na criação", () => {
    expect(Object.keys(validateUser(EMPTY_USER_FORM, false)).sort()).toEqual(["email", "name", "password"]);
  });

  it("senha é opcional na edição, mas se vier precisa de 8 caracteres", () => {
    expect(validateUser({ ...valid, password: "" }, true)).toEqual({});
    expect(validateUser({ ...valid, password: "123" }, true).password).toBeDefined();
  });
});

describe("toUserPayload", () => {
  it("converte perfil e status, e omite senha vazia", () => {
    const payload = toUserPayload({ ...valid(), roleId: "3", isActive: false });
    expect(payload).toMatchObject({ roleId: 3, status: "inactive", phone: null });
    expect(payload).not.toHaveProperty("password");
  });
});

function valid() {
  return { ...EMPTY_USER_FORM, name: " Ana ", email: "ana@x.com" };
}

describe("userDisplay", () => {
  it("busca por nome e e-mail", () => {
    const list = [user("Ana", "ana@x.com"), user("Bruno", "b@y.com")];
    expect(filterUsers(list, "bru")).toHaveLength(1);
    expect(filterUsers(list, "x.com")).toHaveLength(1);
  });

  it("status e perfil", () => {
    expect(isUserActive(user("A", "a@a.com", "inactive"))).toBe(false);
    expect(isUserActive(user("A", "a@a.com", null))).toBe(true);
    expect(roleName([{ id: 2, name: "Admin" }], 2)).toBe("Admin");
    expect(roleName([], 2)).toBe("-");
  });
});

describe("userStats", () => {
  it("conta ativos, inativos, admins, sem perfil e acessos", () => {
    const base: UserRecord = { id: 1, name: "A", email: "a@a.com", phone: null, imagePath: null, status: "active", roleId: 1, isSuperAdmin: false, lastLoginAt: null };
    const users: UserRecord[] = [
      { ...base, id: 1, lastLoginAt: "2026-12-09T10:00:00Z" },
      { ...base, id: 2, status: "inactive", lastLoginAt: "2026-11-01T10:00:00Z" },
      { ...base, id: 3, isSuperAdmin: true, roleId: null },
      { ...base, id: 4, roleId: null },
    ];

    expect(userStats(users, "2026-12-10")).toEqual({ total: 4, active: 3, inactive: 1, admins: 1, noRole: 1, neverLoggedIn: 2, activeThisWeek: 1 });
  });
});
