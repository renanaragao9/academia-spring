import { describe, expect, it } from "vitest";

import type { LandingSettings, PublicCompany } from "@/features/landing/types/landingTypes";
import { addressLines, contactAction, externalUrl, mapsUrl, phoneUrl, photoPath, socialUrl, structuredData } from "@/features/landing/utils/landing";
import { moveItem, navLabel, settingsError, tidySettings, visibleSections } from "@/features/landing/utils/landingSettings";
import { fitWithin } from "@/lib/resizePhoto";

const place = { address: "Praça da Sé", number: "10", complement: null, neighborhood: "Sé", city: "São Paulo", state: "SP", zipCode: "01001-000" };

const settings: LandingSettings = {
  published: true,
  headline: " ",
  subtitle: "Apoio",
  buttonLabel: "",
  heroPhoto: null,
  aboutText: null,
  color: "#2563EB",
  theme: "system",
  font: "geist",
  showPrices: true,
  sections: [
    { id: "plans", visible: true, title: "Preços", subtitle: "" },
    { id: "stats", visible: true, title: null, subtitle: null },
    { id: "about", visible: true, title: "Um título comprido demais", subtitle: null },
    { id: "contact", visible: false, title: null, subtitle: null },
  ],
  stats: [{ value: " ", label: "" }],
  highlights: [{ title: "", text: "" }],
  gallery: [],
};

describe("editor da página", () => {
  it("descarta itens vazios e textos em branco antes de salvar", () => {
    const tidy = tidySettings(settings);

    expect([tidy.headline, tidy.buttonLabel, tidy.color, tidy.sections[0].subtitle]).toEqual([null, null, "#2563eb", null]);
    expect([tidy.stats, tidy.highlights]).toEqual([[], []]);
    expect(settingsError(tidy)).toBeNull();
  });

  it("avisa quando falta preencher um item", () => {
    expect(settingsError({ ...settings, stats: [{ value: "10", label: "" }], highlights: [] })).toContain("Números");
    expect(settingsError({ ...settings, stats: [], highlights: [{ title: "", text: "x" }] })).toContain("Diferenciais");
    expect(settingsError({ ...settings, stats: [], highlights: [], color: "azul" })).toContain("cor");
  });

  it("mostra só seções ligadas e com conteúdo, na ordem escolhida", () => {
    const company = { ...place, plans: [{ id: 1 }], description: "Texto", settings: tidySettings(settings) } as PublicCompany;

    expect(visibleSections(company).map(({ id }) => id)).toEqual(["plans", "about"]);
    expect(visibleSections(company).map(navLabel)).toEqual(["Preços", "Sobre"]);
  });

  it("move itens sem sair da lista", () => {
    expect(moveItem([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
    expect(moveItem([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(moveItem([1, 2, 3], 2, 1)).toEqual([1, 2, 3]);
  });

  it("reduz foto grande sem ampliar foto pequena", () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1920, height: 1440 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
});

describe("landing", () => {
  it("aceita só links de site", () => {
    expect(externalUrl("www.academia.com")).toBe("https://www.academia.com/");
    expect(externalUrl("http://academia.com/x")).toBe("http://academia.com/x");
    expect(["javascript:alert(1)", "data:text/html,x", "academia", "", null].map(externalUrl)).toEqual([null, null, null, null, null]);
  });

  it("monta o link das redes a partir do usuário ou do endereço", () => {
    expect(socialUrl("instagram", "@academia.x")).toBe("https://www.instagram.com/academia.x");
    expect(socialUrl("youtube", "academia")).toBe("https://www.youtube.com/@academia");
    expect(socialUrl("facebook", "facebook.com/academia")).toBe("https://facebook.com/academia");
    expect(socialUrl("instagram", "javascript:alert(1)")).toBeNull();
    expect(socialUrl("facebook", null)).toBeNull();
  });

  it("formata o endereço e abre o mapa só com rua e cidade", () => {
    expect(addressLines(place)).toEqual(["Praça da Sé, 10", "Sé · São Paulo/SP", "CEP 01001-000"]);
    expect(mapsUrl({ ...place, name: "X" })).toContain("query=X%2C%20Pra");
    expect(mapsUrl({ ...place, address: null, name: "X" })).toBeNull();
  });

  it("escolhe o melhor contato disponível", () => {
    expect(contactAction({ whatsapp: "(85) 99999-0000", phone: null, email: null }, "Oi")?.href).toContain("wa.me/5585999990000");
    expect(contactAction({ whatsapp: null, phone: "(85) 3333-0000", email: "a@b.com" }, "Oi")?.href).toBe("tel:8533330000");
    expect(contactAction({ whatsapp: null, phone: null, email: "a@b.com" }, "Oi")?.href).toBe("mailto:a@b.com");
    expect(contactAction({ whatsapp: null, phone: null, email: null }, "Oi")).toBeNull();
    expect(phoneUrl("123")).toBeNull();
  });

  it("não deixa o texto da academia fechar o script", () => {
    expect(structuredData({ ...place, name: "</script><b>", settings } as PublicCompany, "https://x.com")).not.toContain("<");
  });

  it("só tem foto quando a academia enviou uma", () => {
    expect(photoPath({ slug: "x", photoVersion: "a1" })).toBe("/academias/x/foto?v=a1");
    expect(photoPath({ slug: "x", photoVersion: null })).toBeNull();
  });
});
