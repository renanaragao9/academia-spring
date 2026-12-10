import { describe, expect, it } from "vitest";

import { LayoutDashboard } from "lucide-react";

import type { NavItem } from "@/features/panel/constants/navigation";
import { initials } from "@/features/panel/utils/format";
import { filterGroups, filterNavigation, isActiveRoute } from "@/features/panel/utils/navigation";
import { can } from "@/lib/auth/permissions";

const items: NavItem[] = [
  { label: "Visão geral", href: "/app", icon: LayoutDashboard },
  { label: "Alunos", href: "/app/alunos", icon: LayoutDashboard, permission: "students.view" },
  { label: "Usuários", href: "/app/usuarios", icon: LayoutDashboard, permission: "users.view" },
];

describe("can", () => {
  it("libera quando não há permissão exigida", () => {
    expect(can([], undefined)).toBe(true);
  });

  it("exige a permissão informada", () => {
    expect(can(["students.view"], "students.view")).toBe(true);
    expect(can(["students.view"], "students.create")).toBe(false);
  });
});

describe("filterNavigation", () => {
  it("mostra só itens livres ou com permissão", () => {
    expect(filterNavigation(items, []).map((item) => item.href)).toEqual(["/app"]);
    expect(filterNavigation(items, ["students.view"]).map((item) => item.href)).toEqual(["/app", "/app/alunos"]);
  });
});

describe("isActiveRoute", () => {
  it("a visão geral só ativa na rota exata", () => {
    expect(isActiveRoute("/app", "/app")).toBe(true);
    expect(isActiveRoute("/app/alunos", "/app")).toBe(false);
  });

  it("demais itens ativam nas subrotas", () => {
    expect(isActiveRoute("/app/alunos/3", "/app/alunos")).toBe(true);
    expect(isActiveRoute("/app/alunos-x", "/app/alunos")).toBe(false);
  });
});

describe("initials", () => {
  it("gera iniciais", () => {
    expect(initials("Ana Maria Souza")).toBe("AM");
    expect(initials("ana")).toBe("A");
  });
});

describe("filterGroups", () => {
  it("remove módulos sem itens visíveis", () => {
    const groups = [
      { label: "Geral", items: [items[0]] },
      { label: "Pessoas", items: [items[1]] },
    ];
    expect(filterGroups(groups, []).map((group) => group.label)).toEqual(["Geral"]);
    expect(filterGroups(groups, ["students.view"]).map((group) => group.label)).toEqual(["Geral", "Pessoas"]);
  });
});
