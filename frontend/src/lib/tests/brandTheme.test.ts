import { describe, expect, it } from "vitest";

import { brandCss, brandThemes, contrast } from "@/lib/brandTheme";

describe("brandTheme", () => {
  it.each(["#ea7a2b", "#dc2626", "#db2777", "#7c3aed", "#2563eb", "#0d9488", "#16a34a", "#334155", "#000000", "#ffffff", "#ffff00"])("mantém %s legível nos dois temas", (color) => {
    const { light, dark } = brandThemes(color)!;
    for (const [theme, background] of [[light, "#ffffff"], [dark, "#171717"]] as const) {
      expect(contrast(theme["--brand"], background)).toBeGreaterThanOrEqual(3);
      expect(contrast(theme["--primary"], background)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme["--primary-foreground"], theme["--primary"])).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme["--brand-foreground"], theme["--brand"])).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme["--brand-deep"], theme["--brand-soft"])).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("mantém a cor escolhida quando ela já é legível", () => {
    expect(brandThemes("#2563eb")!.light["--primary"]).toBe("#2563eb");
  });

  it("usa o visual padrão sem cor válida", () => {
    expect(brandCss(null)).toBeNull();
    expect(brandCss("red;}body{display:none")).toBeNull();
    expect(brandCss("#2563EB")).toMatch(/^html:root\{--brand:#[0-9a-f]{6};.+\}html:root\.dark\{.+\}$/);
  });
});
