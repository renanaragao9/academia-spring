import { describe, expect, it } from "vitest";

import { clickLabel, formatDuration, normalizePath, screenName, studentClickSelector, studentScreenName } from "@/features/usage/utils/usage";

describe("usage", () => {
  it("troca códigos do endereço por um marcador", () => {
    expect(normalizePath("/app/alunos/12/editar")).toBe("/app/alunos/:id/editar");
    expect(normalizePath("/app/fichas/3")).toBe("/app/fichas/:id");
  });

  it.each([
    ["Fichas (3)", "", undefined, "Fichas"],
    ["", "lucide lucide-trash-2", undefined, "Apagar"],
    ["qualquer", "", "Chamar no chat", "Chamar no chat"],
    ["", "lucide lucide-desconhecido", undefined, null],
  ])("nomeia o clique %s %s", (text, icon, explicit, expected) => {
    expect(clickLabel(text, icon, explicit)).toBe(expected);
  });

  it.each([
    ["/app", "Visão geral"],
    ["/app/alunos/:id", "Alunos: detalhe"],
    ["/app/alunos/:id/editar", "Alunos: edição"],
    ["/app/fichas/nova", "Fichas de treino: inclusão"],
  ])("dá nome à tela %s", (path, name) => {
    expect(screenName(path)).toBe(name);
  });

  it("formata a duração", () => {
    expect([formatDuration(45), formatDuration(600), formatDuration(3900)]).toEqual(["45 s", "10 min", "1 h 5 min"]);
  });
});

describe("aluno", () => {
  it("dá nome às telas do app", () => {
    expect([studentScreenName("/aluno"), studentScreenName("/aluno/treino"), studentScreenName("/aluno/x")]).toEqual(["Início", "Treino", "Outra"]);
  });

  it("só conta botões do sistema onde há conteúdo escrito por pessoas", () => {
    expect(studentClickSelector("Chat")).not.toContain("role");
    expect(studentClickSelector("Treino")).toContain("button, a");
  });
});
