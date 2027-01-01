import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { ADVANTAGES, FAQ, HIGHLIGHTS, MODULES, SHOWCASE, SITE_LINKS, WHATSAPP_HREF } from "@/features/site/utils/siteContent";
import { EXERCISES } from "@/features/site/utils/previewExercises";
import { siteStructuredData } from "@/features/site/utils/siteStructuredData";
import { APP_LOGO, APP_SHARE_IMAGE } from "@/lib/brand";

const publicFile = (path: string) => fileURLToPath(new URL(`../../../../public${path}`, import.meta.url));

describe("landing do sistema", () => {
  it("usa imagens de exercício que existem", () => {
    for (const { image } of Object.values(EXERCISES)) expect(existsSync(publicFile(image)), image).toBe(true);
  });

  it("aponta a logo e a imagem de compartilhamento para arquivos que existem", () => {
    for (const path of [APP_LOGO, APP_SHARE_IMAGE]) expect(existsSync(publicFile(path)), path).toBe(true);
  });

  it("abre o WhatsApp no número de atendimento", () => {
    expect(WHATSAPP_HREF).toMatch(/^https:\/\/wa\.me\/5585921674573\?text=/);
  });

  it("não repete títulos dentro de cada lista", () => {
    for (const titles of [ADVANTAGES, MODULES, HIGHLIGHTS, SHOWCASE].map((list) => list.map(({ title }) => title))) expect(new Set(titles).size).toBe(titles.length);
    expect(new Set(FAQ.map(({ question }) => question)).size).toBe(FAQ.length);
  });

  it("tem uma seção de totem para o link do menu", () => {
    expect(SITE_LINKS.map(({ href }) => href)).toContain("#totem");
    expect(SHOWCASE.some(({ id }) => id === "totem")).toBe(true);
  });

  it("gera dados estruturados válidos e seguros para o script", () => {
    const text = siteStructuredData();
    const types = JSON.parse(text)["@graph"].map((item: { "@type": string }) => item["@type"]);
    expect(types).toEqual(["Organization", "WebSite", "WebPage", "SoftwareApplication", "FAQPage"]);
    expect(text).not.toContain("<");
  });
});

describe("arquivos para buscadores", () => {
  it("lista só páginas abertas no sitemap", () => {
    const blocked = [robots().rules].flat().flatMap(({ disallow }) => disallow ?? []);
    const paths = sitemap().map(({ url }) => new URL(url).pathname);
    expect(paths).toContain("/");
    for (const path of paths) expect(blocked.some((prefix) => path.startsWith(prefix))).toBe(false);
  });
});
