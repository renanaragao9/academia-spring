import { describe, expect, it } from "vitest";

import { validatePassword } from "@/features/profile/validators/profileValidators";

describe("validatePassword", () => {
  it("aceita uma troca válida", () => {
    expect(validatePassword({ currentPassword: "antiga-123", newPassword: "nova-1234", confirmation: "nova-1234" })).toEqual({});
  });

  it("recusa campos vazios, senha repetida e confirmação diferente", () => {
    expect(Object.keys(validatePassword({ currentPassword: "", newPassword: "", confirmation: "" }))).toEqual(["currentPassword", "newPassword", "confirmation"]);
    expect(validatePassword({ currentPassword: "igual-123", newPassword: "igual-123", confirmation: "igual-123" }).newPassword).toContain("diferente");
    expect(validatePassword({ currentPassword: "antiga-123", newPassword: "nova-1234", confirmation: "outra-123" }).confirmation).toContain("iguais");
  });
});
