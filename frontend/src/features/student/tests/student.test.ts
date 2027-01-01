import { describe, expect, it } from "vitest";

import { EMPTY_STUDENT_FORM, type Student } from "@/features/student/types/studentTypes";
import { filterStudents, formatStudentDate, studentStats } from "@/features/student/utils/studentDisplay";
import { toStudentPayload, validateStudent } from "@/features/student/validators/studentValidators";

const student = (name: string, code: string, email: string | null = null): Student => ({
  id: 1, name, code, email, phone: null,
  imagePath: null, emergencyContactName: null, emergencyContactPhone: null, gender: null, goal: null, birthDate: null, entryDate: null, weight: null, height: null, isActive: true, createdAt: null, lastCheckInAt: null,
});

describe("validateStudent", () => {
  const valid = { ...EMPTY_STUDENT_FORM, name: "Ana", code: "1", email: "ana@email.com", password: "12345678" };

  it("aceita dados válidos", () => {
    expect(validateStudent(valid)).toEqual({});
  });

  it("exige nome, código, e-mail e senha na criação", () => {
    expect(Object.keys(validateStudent(EMPTY_STUDENT_FORM)).sort()).toEqual(["code", "email", "name"]);
  });

  it("senha é opcional na edição, mas se vier precisa de 8 caracteres", () => {
    expect(validateStudent({ ...valid, password: "" })).toEqual({});
    expect(validateStudent({ ...valid, password: "123" }).password).toBeDefined();
  });

  it("valida e-mail, peso e altura", () => {
    const errors = validateStudent({ ...valid, email: "x", weight: "abc", height: "1500" });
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

describe("studentStats", () => {
  it("conta ativos, inativos, novos, aniversariantes, sem contato e sem medidas", () => {
    const base: Student = { id: 1, name: "A", code: "1", email: "a@a.com", phone: null, imagePath: null, emergencyContactName: null, emergencyContactPhone: null, gender: null, goal: null, birthDate: "1990-12-20", entryDate: "2026-12-02", weight: 70, height: 1.7, isActive: true, createdAt: null, lastCheckInAt: null };
    const students: Student[] = [
      base,
      { ...base, id: 2, isActive: false, birthDate: "1990-05-20", entryDate: "2025-01-01", email: null },
      { ...base, id: 3, weight: null, birthDate: null, entryDate: null },
    ];

    expect(studentStats(students, "2026-12-10")).toEqual({ total: 3, active: 2, inactive: 1, newThisMonth: 1, birthdays: 1, noContact: 1, noMeasures: 1, absent: 0, presentToday: 0 });
  });

  it("conta como presente só quem fez check-in hoje", () => {
    const visited = (id: number, lastCheckInAt: string | null): Student => ({ ...student("A", String(id)), id, lastCheckInAt });
    const students = [visited(1, "2026-12-10T06:00:00"), visited(2, "2026-12-09T22:00:00"), visited(3, null)];

    expect(studentStats(students, "2026-12-10").presentToday).toBe(1);
  });
});
