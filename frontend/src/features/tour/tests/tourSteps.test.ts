import { globSync, readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { CARD_HEIGHT, CARD_WIDTH, cardPosition, stepsFor, visibleSteps } from "@/features/tour/utils/tourSteps";

const panelPaths = globSync("src/app/app/**/page.tsx").map((file) =>
  file
    .replace(/^src\/app/, "")
    .replace(/\/page\.tsx$/, "")
    .replace("[id]", "1"),
);

const markedTargets = new Set(
  globSync("src/**/*.tsx").flatMap((file) => Array.from(readFileSync(file, "utf8").matchAll(/\s(?:data-)?tour="([a-z-]+)"/g), ([, target]) => target)),
);

describe("stepsFor", () => {
  it("tem passos próprios em todas as telas do painel", () => {
    expect(panelPaths.length).toBeGreaterThan(40);
    expect(panelPaths.filter((path) => stepsFor(path).length <= stepsFor("/app").filter(({ target }) => target.startsWith("app-")).length)).toEqual([]);
  });

  it("só aponta para blocos marcados nas telas", () => {
    const targets = new Set(panelPaths.flatMap((path) => stepsFor(path).map(({ target }) => target)));

    expect([...targets].filter((target) => !markedTargets.has(target))).toEqual([]);
  });

  it("não deixa bloco marcado sem passo", () => {
    const targets = new Set(panelPaths.flatMap((path) => stepsFor(path).map(({ target }) => target)));

    expect([...markedTargets].filter((target) => !targets.has(target))).toEqual([]);
  });

  it("não repete blocos na mesma tela", () => {
    const repeated = panelPaths.filter((path) => new Set(stepsFor(path).map(({ target }) => target)).size !== stepsFor(path).length);

    expect(repeated).toEqual([]);
  });

  it("separa lista, cadastro e detalhe", () => {
    expect(stepsFor("/app/alunos")[0].target).toBe("list-stats");
    expect(stepsFor("/app/alunos/novo")[0].target).toBe("form-fields");
    expect(stepsFor("/app/alunos/12")[0].target).toBe("student-header");
    expect(stepsFor("/app/fichas/12/editar")[0].target).toBe("sheet-data");
    expect(stepsFor("/app/modelos-ficha/12")[0].target).toBe("template-data");
  });

  it("termina explicando a ajuda", () => {
    expect(stepsFor("/app/mensalidades").at(-1)?.target).toBe("app-help");
  });

  it.each(["/", "/entrar", "/aluno", "/totem", "/app/inexistente"])("não oferece tour em %s", (path) => {
    expect(stepsFor(path)).toEqual([]);
  });
});

describe("visibleSteps", () => {
  it("mantém só os blocos que estão na tela", () => {
    const steps = visibleSteps(stepsFor("/app/alunos"), (target) => target !== "list-stats");

    expect(steps.map(({ target }) => target)).not.toContain("list-stats");
    expect(steps.length).toBe(stepsFor("/app/alunos").length - 1);
  });
});

describe("cardPosition", () => {
  const desktop = { width: 1280, height: 800 };
  const phone = { width: 360, height: 640 };

  it("fica abaixo do bloco quando cabe", () => {
    expect(cardPosition({ top: 100, bottom: 200, left: 300 }, desktop)).toEqual({ top: 212, left: 300 });
  });

  it("vai para cima quando não cabe embaixo", () => {
    expect(cardPosition({ top: 600, bottom: 780, left: 300 }, desktop).top).toBe(600 - 12 - CARD_HEIGHT);
  });

  it("fica no rodapé quando o bloco ocupa a tela toda", () => {
    expect(cardPosition({ top: 0, bottom: 2000, left: 300 }, desktop).top).toBe(800 - CARD_HEIGHT - 16);
  });

  it("não sai da tela pela direita", () => {
    expect(cardPosition({ top: 10, bottom: 50, left: 1250 }, desktop).left).toBe(1280 - CARD_WIDTH - 16);
  });

  it("cabe na tela do celular", () => {
    const { top, left } = cardPosition({ top: 500, bottom: 630, left: 340 }, phone, 300);

    expect(left).toBe(360 - CARD_WIDTH - 16);
    expect(top).toBe(500 - 12 - 300);
  });

  it("não passa do topo quando o cartão é alto", () => {
    expect(cardPosition({ top: 0, bottom: 640, left: 0 }, phone, 700).top).toBe(16);
  });

  it("fica no centro sem bloco", () => {
    expect(cardPosition(null, desktop, 200)).toEqual({ top: 300, left: 480 });
  });
});
