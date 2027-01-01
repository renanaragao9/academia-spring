import { describe, expect, it } from "vitest";

import { birthDateParts, birthDateToIso, centerSquare, changeLabel, checkInTime, displayCode, formatRest, greeting, isExerciseDone, lastVisitLabel, longDate, maskBirthDate, measureChange, planProgress, recentVisits, trainingWeeks, weekDays, weekStreak } from "@/features/tablet/utils/tablet";

const today = "2026-12-31";
const checkIns = ["2026-12-31T18:02:10", "2026-12-29T07:00:00", "2026-12-22T07:00:00", "2026-12-15T07:00:00", "2026-11-03T07:00:00"];

describe("tablet", () => {
  it("formata e valida a data de nascimento digitada", () => {
    expect(["0", "0509", "05091998", "050919981"].map(maskBirthDate)).toEqual(["0", "05/09", "05/09/1998", "05/09/1998"]);
    expect(birthDateToIso("05/09/1998")).toBe("1998-09-05");
    expect(["05/09/19", "31/02/2000", ""].map(birthDateToIso)).toEqual([null, null, null]);
  });

  it("separa a data digitada em dia, mês e ano", () => {
    const parts = birthDateParts("05/0");

    expect(parts.map((part) => part.digits)).toEqual(["05", "0", ""]);
    expect(parts.map((part) => part.isActive)).toEqual([false, true, false]);
    expect(birthDateParts("05/09/1998").some((part) => part.isActive)).toBe(false);
  });

  it("mostra o código como aparece no cadastro", () => {
    expect(["7", "007", "1234", "482913", " vip-1 "].map(displayCode)).toEqual(["AL007", "AL007", "AL1234", "482913", "VIP-1"]);
  });

  it("cumprimenta conforme a hora", () => {
    expect([4, 5, 11, 12, 17, 18, 23, 0].map(greeting)).toEqual(["Boa noite", "Bom dia", "Bom dia", "Boa tarde", "Boa tarde", "Boa noite", "Boa noite", "Boa noite"]);
    expect(longDate(today)).toBe("quinta-feira, 31 de dezembro");
  });

  it("marca os dias da semana com check-in, começando na segunda", () => {
    const days = weekDays(checkIns, today);

    expect(days[0].date).toBe("2026-12-28");
    expect(days.filter((day) => day.isDone).map((day) => day.label)).toEqual(["Ter", "Qui"]);
    expect(days.find((day) => day.isToday)?.label).toBe("Qui");
  });

  it("monta o calendário de treinos e conta 30 dias", () => {
    const days = trainingWeeks(checkIns, today, 4);

    expect([days.length, days[0].date, days[27].date]).toEqual([28, "2026-12-07", "2027-01-03"]);
    expect(days.filter((day) => day.isDone).map((day) => day.date)).toEqual(["2026-12-15", "2026-12-22", "2026-12-29", "2026-12-31"]);
    expect(days.filter((day) => day.isFuture)).toHaveLength(3);
    expect(recentVisits(checkIns, today)).toBe(4);
  });

  it("conta semanas seguidas sem zerar antes do primeiro treino da semana", () => {
    expect(weekStreak(checkIns, today)).toBe(3);
    expect(weekStreak(checkIns.slice(2), today)).toBe(2);
    expect(weekStreak([], today)).toBe(0);
  });

  it("mostra a hora do check-in só se for de hoje", () => {
    expect(checkInTime(checkIns, today)).toBe("18:02");
    expect(checkInTime(checkIns.slice(1), today)).toBeNull();
  });

  it("diz quando foi o último treino", () => {
    expect([checkIns, checkIns.slice(1), ["2026-12-30T07:00:00"], []].map((items) => lastVisitLabel(items, today))).toEqual(["Hoje", "Há 2 dias", "Ontem", "Nenhum ainda"]);
  });

  it("descreve a mudança da medida em palavras", () => {
    expect([changeLabel(-1.2, "kg"), changeLabel(2, null), changeLabel(0, "cm")]).toEqual(["1,2 kg a menos", "2 a mais", "Igual à anterior"]);
  });

  it("mostra quanto falta do plano", () => {
    const plan = (startDate: string, endDate: string) => planProgress({ startDate, endDate }, today);

    expect(plan("2026-12-21", "2027-01-10")).toEqual({ percent: 50, label: "Faltam 10 dias" });
    expect(plan("2026-12-01", "2027-01-01").label).toBe("Falta 1 dia");
    expect(plan(today, today)).toEqual({ percent: 100, label: "Termina hoje" });
    expect(plan("2026-11-01", "2026-12-01")).toEqual({ percent: 100, label: "Plano encerrado" });
    expect(plan("2027-01-05", "2027-02-05").percent).toBe(0);
  });

  it("recorta a foto no centro", () => {
    expect(centerSquare(1280, 720)).toEqual({ x: 280, y: 0, side: 720 });
    expect(centerSquare(480, 640)).toEqual({ x: 0, y: 80, side: 480 });
  });

  it("compara medidas do mesmo tipo e unidade", () => {
    const weight = { measurementTypeId: 1, name: "Peso", value: 79.7, unit: "kg" };

    expect(measureChange(weight, { id: 1, name: null, date: today, measures: [{ ...weight, value: 80.9 }] })).toBe(-1.2);
    expect(measureChange(weight, { id: 1, name: null, date: today, measures: [{ ...weight, unit: "lb" }] })).toBeNull();
    expect(measureChange(weight, undefined)).toBeNull();
  });

  it("conclui o exercício quando todas as séries foram feitas", () => {
    expect(isExerciseDone({ id: 1, series: 3 }, { 1: 2 })).toBe(false);
    expect(isExerciseDone({ id: 1, series: 3 }, { 1: 3 })).toBe(true);
    expect(isExerciseDone({ id: 1, series: 0 }, {})).toBe(false);
    expect(formatRest(95)).toBe("1:35");
  });
});
