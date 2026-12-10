import { describe, expect, it } from "vitest";

import type { Configuration } from "@/features/configuration/types/configurationTypes";
import { configurationToForm, toConfigurationPayload, validateConfiguration } from "@/features/configuration/utils/configurationDisplay";

const saved = { id: 1, name: "Academia X", email: "a@b.com", logo: "logo.png", favicon: null, landingConfig: { a: 1 } } as unknown as Configuration;

describe("configuration", () => {
  it("form vazio quando não há configuração", () => {
    expect(configurationToForm(null)).toMatchObject({ name: "", email: "", notes: "" });
  });

  it("carrega valores e troca null por vazio", () => {
    expect(configurationToForm(saved)).toMatchObject({ name: "Academia X", cnpj: "" });
  });

  it("valida nome e e-mail", () => {
    expect(validateConfiguration({ ...configurationToForm(null), email: "x" })).toEqual({ name: expect.any(String), email: expect.any(String) });
    expect(validateConfiguration(configurationToForm(saved))).toEqual({});
  });

  it("payload troca vazio por null e preserva logo e landing", () => {
    const form = { ...configurationToForm(saved), name: " Nova ", phone: " " };
    expect(toConfigurationPayload(form, saved)).toMatchObject({ name: "Nova", phone: null, cnpj: null, logo: "logo.png", landingConfig: { a: 1 } });
  });
});
