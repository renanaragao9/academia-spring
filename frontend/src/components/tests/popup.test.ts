import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { Popup, type PopupContent, type PopupTone } from "@/components/Popup";

const noop = () => undefined;

const render = (tone: PopupTone, title: string, content: PopupContent = {}) => renderToStaticMarkup(createElement(Popup, { tone, title, ...content, onClose: noop }));

describe("Popup", () => {
  it("mostra título, descrição, ação e o botão de fechar", () => {
    const html = render("info", "Ana Beatriz", { description: "Nova mensagem no chat", action: { label: "Abrir", onClick: noop } });

    expect(html).toContain("Ana Beatriz");
    expect(html).toContain("Nova mensagem no chat");
    expect(html).toContain("Abrir");
    expect(html).toContain('aria-label="Fechar aviso"');
  });

  it.each<[PopupTone, string]>([
    ["success", "border-l-brand"],
    ["error", "border-l-destructive"],
    ["warning", "border-l-amber-500"],
  ])("usa a cor do aviso %s", (tone, border) => {
    expect(render(tone, "Aviso")).toContain(border);
  });
});
