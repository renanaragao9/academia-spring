import { describe, expect, it } from "vitest";

import { EMPTY_STUDENT_FORM, type Student } from "@/features/student/types/studentTypes";
import { filterStudents, formatStudentDate } from "@/features/student/utils/studentDisplay";
import { toStudentPayload, validateStudent } from "@/features/student/validators/studentValidators";

const student = (name: string, code: string, email: string | null = null): Student => ({
  id: 1, name, code, email, phone: null, gender: null, birthDate: null, entryDate: null, weight: null, height: null, isActive: true, createdAt: null,
});

describe("validateStudent", () => {
  const valid = { ...EMPTY_STUDENT_FORM, name: "Ana", code: "1", password: "12345678" };

  it("aceita dados válidos", () => {
    expect(validateStudent(valid, false)).toEqual({});
  });

  it("exige nome, código e senha na criação", () => {
    expect(Object.keys(validateStudent(EMPTY_STUDENT_FORM, false)).sort()).toEqual(["code", "name", "password"]);
  });

  it("senha é opcional na edição, mas se vier precisa de 8 caracteres", () => {
    expect(validateStudent({ ...valid, password: "" }, true)).toEqual({});
    expect(validateStudent({ ...valid, password: "123" }, true).password).toBeDefined();
  });

  it("valida e-mail, peso e altura", () => {
    const errors = validateStudent({ ...valid, email: "x", weight: "abc", height: "1500" }, false);
    expect(Object.keys(errors).sort()).toEqual(["email", "height", "weight"]);
  });
});

describe("toStudentPayload", () => {
  it("converte vazios em null e vírgula decimal em número", () => {
    const payload = toStudentPayload({ ...EMPTY_STUDENT_FORM, name: " Ana ", code: "1", weight: "70,5", height: "" });
    expect(payload).toMatchObject({ name: "Ana", email: null, weight: 70.5, height: null });
    expect(payload).not.toHaveProperty("password");
  });
});

describe("studentDisplay", () => {
  it("busca por nome, código e e-mail", () => {
    const list = [student("Ana Souza", "001", "ana@x.com"), student("Bruno", "002")];
    expect(filterStudents(list, "ana")).toHaveLength(1);
    expect(filterStudents(list, "002")).toHaveLength(1);
    expect(filterStudents(list, "")).toHaveLength(2);
  });

  it("formata a data", () => {
    expect(formatStudentDate("2026-03-05")).toBe("05/03/2026");
    expect(formatStudentDate(null)).toBe("-");
  });
});
