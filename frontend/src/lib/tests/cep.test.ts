import { describe, expect, it } from "vitest";

import { isCep, toCepAddress } from "@/lib/cep";
import { maskCep } from "@/lib/masks";

describe("cep", () => {
  it("formata e valida", () => {
    expect(maskCep("60000")).toBe("60000");
    expect(maskCep("600001234")).toBe("60000-123");
    expect(isCep("60000-123")).toBe(true);
    expect(isCep("6000")).toBe(false);
  });

  it("converte o endereço e trata CEP inexistente", () => {
    expect(toCepAddress({ cep: "01001-000", logradouro: "Praça da Sé", complemento: "lado ímpar", bairro: "Sé", localidade: "São Paulo", uf: "SP" })).toEqual({ zipCode: "01001-000", address: "Praça da Sé", neighborhood: "Sé", city: "São Paulo", state: "SP", detail: "lado ímpar" });
    expect(toCepAddress({ erro: "true" })).toBeNull();
  });
});
