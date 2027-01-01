import { describe, expect, it } from "vitest";

import type { Student } from "@/features/student/types/studentTypes";
import { matchesStudentStat } from "@/features/student/utils/studentDisplay";

import { ageInYears, assessmentMeasures, attendance, birthdayStatus, feeSituation, measureSeries, sheetSituation, whatsappUrl } from "@/features/student/utils/studentInsights";

const today = "2026-12-31";
const fee = (dueDate: string, status = "pending") => ({ id: 1, status, overdue: false, datePayment: null, startDate: dueDate, endDate: dueDate, dueDate, fullPayment: 100, discountPayment: 10, amountPaid: null, studentId: 1, paymentTypeId: 1, planTypeId: 1 });
const sheet = (endDate: string | null, isActive = true) => ({ id: 1, name: "A", startDate: null, endDate, isActive, studentId: 1 });

describe("studentInsights", () => {
  it("calcula idade e aniversário", () => {
    expect(ageInYears("2000-12-31", today)).toBe(26);
    expect(ageInYears("2001-01-01", "2026-12-31")).toBe(25);
    expect(ageInYears(null, today)).toBeNull();
    expect(birthdayStatus("1990-12-31", today)).toBe("today");
    expect(birthdayStatus("1990-12-01", today)).toBe("month");
    expect(birthdayStatus("1990-11-30", today)).toBeNull();
  });

  it("resume a situação financeira", () => {
    expect(feeSituation([fee("2026-12-21")], today)).toMatchObject({ tone: "critical", title: "Atrasado há 10 dias" });
    expect(feeSituation([fee("2027-01-10")], today).title).toBe("Em dia");
    expect(feeSituation([fee("2026-01-10", "canceled")], today).title).toBe("Sem mensalidade");
  });

  it("avisa sobre a ficha", () => {
    expect(sheetSituation([sheet("2027-01-05")], today)).toMatchObject({ tone: "warning", title: "Ficha vence em 5 dias" });
    expect(sheetSituation([sheet("2026-12-30")], today).title).toBe("Ficha vencida há 1 dia");
    expect(sheetSituation([sheet("2027-05-01", false)], today).title).toBe("Sem ficha ativa");
  });

  it("monta o link do WhatsApp com DDI do Brasil", () => {
    expect(whatsappUrl("(85) 99000-0000", "Oi")).toBe("https://wa.me/5585990000000?text=Oi");
    expect(whatsappUrl("123", "Oi")).toBeNull();
  });

 it("resume a frequência", () => {
    const at = (date: string) => ({ createdAt: `${date}T08:00:00` });

    expect(attendance([], today).title).toBe("Sem check-in");
    expect(attendance([at("2026-12-31"), at("2026-12-20")], today)).toMatchObject({ title: "Presente hoje", detail: "2 presenças nos últimos 30 dias" });
    expect(attendance([at("2026-12-01")], today)).toMatchObject({ tone: "critical", title: "Última visita há 30 dias" });
  });

  it("marca como sumido só o ativo sem visita há 14 dias", () => {
    const student = (lastCheckInAt: string | null, isActive = true) => ({ lastCheckInAt, isActive }) as Student;

    expect(matchesStudentStat(student("2026-12-17T08:00:00"), "sumidos", today)).toBe(true);
    expect(matchesStudentStat(student("2026-12-18T08:00:00"), "sumidos", today)).toBe(false);
    expect(matchesStudentStat(student("2026-11-01T08:00:00", false), "sumidos", today)).toBe(false);
    expect(matchesStudentStat(student(null), "sumidos", today)).toBe(false);
  });

  it("ordena as medidas por data", () => {
    const full = (startDate: string, value: number) => ({ assessment: { id: 1, name: null, observations: null, startDate, endDate: null, isActive: true, studentId: 1 }, items: [{ id: 1, unit: "kg", notes: null, value, order: 1, measurementTypeId: 7 }] });

    expect(measureSeries([full("2026-12-01", 60), full("2026-10-01", 64)], [{ id: 7, name: "Peso" }])).toEqual([
      { id: 7, name: "Peso", unit: "kg", points: [{ date: "2026-10-01", value: 64 }, { date: "2026-12-01", value: 60 }] },
    ]);
  });

  it("lista as medidas de cada avaliação na ordem em que foram anotadas", () => {
    const item = (id: number, measurementTypeId: number, value: number, unit: string | null, order: number) => ({ id, unit, notes: null, value, order, measurementTypeId });
    const assessment = { id: 5, name: null, observations: null, startDate: null, endDate: null, isActive: true, studentId: 1 };

    expect(assessmentMeasures([{ assessment, items: [item(1, 7, 70.5, "kg", 2), item(2, 8, 12, null, 1)] }], [{ id: 7, name: "Peso" }])).toEqual({
      5: [{ id: 2, name: "Medida", value: "12" }, { id: 1, name: "Peso", value: "70,5 kg" }],
    });
  });
});
