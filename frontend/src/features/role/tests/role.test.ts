import { describe, expect, it } from "vitest";

import type { Permission, Role } from "@/features/role/types/roleTypes";
import { EMPTY_ROLE_FORM } from "@/features/role/types/roleTypes";
import { filterRoles, groupPermissions, sectionRows, toggleIds } from "@/features/role/utils/roleDisplay";
import { toRolePayload, validateRole } from "@/features/role/validators/roleValidators";

const permissions: Permission[] = [
  { id: 1, code: "students.view", group: "students" },
  { id: 2, code: "students.create", group: "students" },
  { id: 3, code: "users.view", group: "users" },
  { id: 4, code: "outra.coisa", group: "users" },
];

describe("groupPermissions", () => {
  it("agrupa por recurso e ignora códigos fora do padrão", () => {
    const rows = groupPermissions(permissions);
    expect(rows.map((row) => row.resource)).toEqual(["students", "users"]);
    expect(rows[0].byAction.create?.id).toBe(2);
    expect(rows[1].byAction.view?.id).toBe(3);
  });
});

describe("toggleIds", () => {
  it("marca e desmarca sem duplicar", () => {
    expect(toggleIds([1], [1, 2], true).sort()).toEqual([1, 2]);
    expect(toggleIds([1, 2, 3], [1, 2], false)).toEqual([3]);
  });
});

describe("validateRole / toRolePayload", () => {
  it("exige nome", () => {
    expect(validateRole(EMPTY_ROLE_FORM).name).toBeDefined();
    expect(validateRole({ ...EMPTY_ROLE_FORM, name: "Instrutor" })).toEqual({});
  });

  it("limpa os campos do payload", () => {
    expect(toRolePayload({ name: " Instrutor ", description: " ", permissionIds: [1] })).toEqual({ name: "Instrutor", description: null, permissionIds: [1] });
  });
});

describe("filterRoles", () => {
  it("busca por nome e descrição", () => {
    const roles: Role[] = [
      { id: 1, name: "Admin", description: null, permissionIds: [] },
      { id: 2, name: "Instrutor", description: "Treinos", permissionIds: [] },
    ];
    expect(filterRoles(roles, "trein")).toHaveLength(1);
    expect(filterRoles(roles, "admin")).toHaveLength(1);
  });
});

describe("sectionRows", () => {
  it("separa em blocos e manda recursos desconhecidos para Outros", () => {
    const rows = groupPermissions([
      { id: 1, code: "students.view", group: "students" },
      { id: 2, code: "monthly-fees.view", group: "monthly-fees" },
      { id: 3, code: "novo.view", group: "novo" },
    ]);
    expect(sectionRows(rows).map((section) => section.title)).toEqual(["Pessoas e acesso", "Financeiro", "Outros"]);
  });
});
