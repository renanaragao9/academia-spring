import { describe, expect, it } from "vitest";

import { EMPTY_REGISTER } from "@/features/auth/register/types/registerTypes";
import { isStrongPassword, passwordRules, toRegisterPayload, validateRegister } from "@/features/auth/register/validators/registerValidators";

const valid = { name: "Maria Silva", companyName: "Academia Forte", email: "maria@example.com", password: "senha1234", confirmPassword: "senha1234" };

describe("passwordRules", () => {
  it("espelha a regra do backend (mínimo de 8 caracteres)", () => {
    expect(passwordRules("senha1234").every((rule) => rule.met)).toBe(true);
    expect(isStrongPassword("curta")).toBe(false);
    expect(passwordRules("x").map((rule) => rule.key)).toEqual(["length"]);
  });
});

describe("validateRegister", () => {
  it("aceita dados válidos", () => {
    expect(validateRegister(valid)).toEqual({});
  });

  it("aponta todos os campos inválidos", () => {
    expect(Object.keys(validateRegister(EMPTY_REGISTER)).sort()).toEqual(["companyName", "email", "name", "password"]);
  });

  it("exige confirmação igual à senha", () => {
    expect(validateRegister({ ...valid, confirmPassword: "outra1234" }).confirmPassword).toBe("As senhas não coincidem.");
  });

  it("recusa e-mail mal formado, nome e empresa curtos", () => {
    expect(validateRegister({ ...valid, email: "sem-arroba" }).email).toBe("Informe um e-mail válido.");
    expect(validateRegister({ ...valid, name: " a " }).name).toBe("Informe seu nome.");
    expect(validateRegister({ ...valid, companyName: "" }).companyName).toBe("Informe o nome da academia.");
  });
});

describe("toRegisterPayload", () => {
  it("normaliza e usa os nomes de campo da API (sem confirmação de senha)", () => {
    expect(toRegisterPayload({ ...valid, name: "  Maria Silva ", email: " MARIA@Example.com ", companyName: " Academia Forte " })).toEqual({
      name: "Maria Silva",
      companyName: "Academia Forte",
      email: "maria@example.com",
      password: "senha1234",
    });
  });
});
