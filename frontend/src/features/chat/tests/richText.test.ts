import { describe, expect, it } from "vitest";

import { linksOf, parseBlocks, parseInline, prefixLines, wrapSelection } from "@/features/chat/utils/richText";

describe("texto do chat", () => {
  it("reconhece a formatação", () => {
    expect(parseInline("a **b** *c* ~~d~~ `e`").map(({ kind }) => kind)).toEqual(["text", "bold", "text", "italic", "text", "strike", "text", "code"]);
  });

  it("não formata o conteúdo de código nem asterisco solto", () => {
    expect(parseInline("`**a**`")).toEqual([{ kind: "code", text: "**a**" }]);
    expect(parseInline("3 * 4 * 5")).toEqual([{ kind: "text", text: "3 * 4 * 5" }]);
  });

  it("separa a pontuação do link e só aceita http", () => {
    expect(parseInline("veja https://a.test/x.")).toEqual([
      { kind: "text", text: "veja " },
      { kind: "link", text: "https://a.test/x" },
      { kind: "text", text: "." },
    ]);
    expect(linksOf("javascript:alert(1) https://a.test **https://b.test** https://a.test")).toEqual(["https://a.test", "https://b.test"]);
  });

  it("agrupa listas e citações", () => {
    expect(parseBlocks("oi\n- a\n- b\n> c")).toEqual([
      { kind: "text", lines: ["oi"] },
      { kind: "list", lines: ["a", "b"] },
      { kind: "quote", lines: ["c"] },
    ]);
  });

  it("aplica a formatação no trecho escolhido", () => {
    expect(wrapSelection("um dois", 3, 7, "**")).toEqual({ value: "um **dois**", start: 5, end: 9 });
    expect(prefixLines("um\ndois", 4, 7, "- ").value).toBe("um\n- dois");
  });
});
