import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { StudentEvolution } from "@/features/student/components/StudentEvolution";
import type { MeasurePoint } from "@/features/student/utils/studentInsights";

const render = (points: MeasurePoint[]) => renderToStaticMarkup(createElement(StudentEvolution, { series: [{ id: 1, name: "Peso", unit: "kg", points }] }));

describe("StudentEvolution", () => {
  it("esconde a tabela de leitor de tela dentro de um bloco, com o título junto", () => {
    expect(render([{ date: "2026-11-14", value: 70 }])).toContain('<div class="sr-only"><table><caption>Peso</caption>');
  });

  it("só desenha o gráfico a partir da segunda avaliação", () => {
    const one = render([{ date: "2026-11-14", value: 70 }]);
    const two = render([{ date: "2026-10-14", value: 72 }, { date: "2026-11-14", value: 70 }]);

    expect(one).not.toContain("<polyline");
    expect(two).toContain("<polyline");
    expect(two).toContain("-2 kg");
  });
});
