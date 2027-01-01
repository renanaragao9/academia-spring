import { globSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { HELP_DOCS } from "@/features/help/docs";
import { getHelpTopic, HELP_TOPICS } from "@/features/help/utils/helpTopics";
import { renderHelpMarkdown, slugify } from "@/features/help/utils/renderMarkdown";
import { NAVIGATION_GROUPS } from "@/features/panel/constants/navigation";

const panelPaths = globSync("src/app/app/**/page.tsx").map((file) =>
  file
    .replace(/^src\/app/, "")
    .replace(/\/page\.tsx$/, "")
    .replace("[id]", "1"),
);

describe("getHelpTopic", () => {
  it("encontra ajuda para todas as telas do painel", () => {
    expect(panelPaths.length).toBeGreaterThan(40);
    expect(panelPaths.filter((path) => !getHelpTopic(path))).toEqual([]);
  });

  it("só mostra a visão geral na própria visão geral", () => {
    expect(panelPaths.filter((path) => getHelpTopic(path)?.id === "overview")).toEqual(["/app"]);
  });

  it("encontra ajuda para todos os itens do menu do painel", () => {
    const hrefs = NAVIGATION_GROUPS.flatMap(({ items }) => items.map(({ href }) => href)).filter((href) => href.startsWith("/app"));

    expect(hrefs.filter((href) => !getHelpTopic(href))).toEqual([]);
  });

  it.each([
    ["/app/alunos", "students"],
    ["/app/alunos/novo", "students"],
    ["/app/alunos/12/editar", "students"],
    ["/app/alunos/12", "studentProfile"],
    ["/app/fichas/12", "trainingSheetDetail"],
    ["/app/fichas/nova", "trainingSheets"],
    ["/app/perfil", "profile"],
    ["/app/perfis", "roles"],
    ["/app/perfis/3/editar", "roles"],
  ])("resolve %s para %s", (path, id) => {
    expect(getHelpTopic(path)?.id).toBe(id);
  });

  it.each(["/", "/entrar", "/aluno", "/totem", "/app/alunosx", "/app/inexistente"])("não oferece ajuda em %s", (path) => {
    expect(getHelpTopic(path)).toBeNull();
  });
});

describe("HELP_DOCS", () => {
  it.each(HELP_TOPICS.map(({ id, title }) => [id, title] as const))("%s tem título, tópicos e seção de permissões", (id, title) => {
    const source = HELP_DOCS[id];
    const { html, toc } = renderHelpMarkdown(source);

    expect(source.startsWith(`# ${title}\n`)).toBe(true);
    expect(toc.length).toBeGreaterThanOrEqual(3);
    expect(toc.at(-1)?.text).toBe("Se algo não aparecer para você");
    expect(html).not.toContain("**");
    expect(html).not.toContain("undefined");
  });
});

describe("renderHelpMarkdown", () => {
  it("cria âncoras e lista de tópicos a partir dos subtítulos", () => {
    const { html, toc } = renderHelpMarkdown("# Tela\n\n## Situação\n\nTexto\n\n## Ações **rápidas**\n");

    expect(toc).toEqual([
      { id: "situacao", text: "Situação" },
      { id: "acoes-rapidas", text: "Ações rápidas" },
    ]);
    expect(html).toContain('<h2 id="situacao">Situação</h2>');
  });

  it("não repete âncoras de subtítulos iguais", () => {
    expect(renderHelpMarkdown("## Dica\n\n## Dica\n\n## Dica\n").toc.map(({ id }) => id)).toEqual(["dica", "dica-1", "dica-2"]);
  });

  it("converte tabelas", () => {
    expect(renderHelpMarkdown("| A | B |\n| --- | --- |\n| 1 | 2 |\n").html).toContain("<table>");
  });

  it("remove acentos e símbolos da âncora", () => {
    expect(slugify("  Avaliação: início & fim  ")).toBe("avaliacao-inicio-fim");
  });
});
