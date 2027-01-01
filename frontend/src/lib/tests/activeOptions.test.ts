import { describe, expect, it } from "vitest";

import { activeOptions } from "@/lib/activeOptions";

const options = [
  { id: 1, name: "Pix", isActive: true },
  { id: 2, name: "Cheque", isActive: false },
  { id: 3, name: "Boleto", isActive: false },
];

const names = (...keptIds: string[]) => activeOptions(options, ...keptIds).map(({ name }) => name);

describe("activeOptions", () => {
  it("esconde os inativos em um cadastro novo", () => {
    expect(names("")).toEqual(["Pix"]);
  });

  it("mantém o inativo que o registro já usa", () => {
    expect(names("2")).toEqual(["Pix", "Cheque"]);
  });

  it("mantém o valor original depois de trocar a escolha", () => {
    expect(names("1", "3")).toEqual(["Pix", "Boleto"]);
  });

  it("mantém opções que não informam situação", () => {
    expect(activeOptions([{ id: 7, name: "Supino reto" }])).toHaveLength(1);
  });
});
