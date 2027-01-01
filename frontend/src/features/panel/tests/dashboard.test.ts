import { describe, expect, it } from "vitest";

import type { MonthlyFee } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { dailyCheckIns, dueFees, monthlyFlow, upcomingBirthdays } from "@/features/panel/utils/dashboard";
import type { Student } from "@/features/student/types/studentTypes";

const today = "2027-01-15";
const fee = { id: 1, status: "pending", datePayment: null, dueDate: "2027-01-10", fullPayment: 120, discountPayment: 20, amountPaid: null, studentId: 1 } as MonthlyFee;
const student = { id: 1, name: "Ana", imagePath: null, isActive: true, birthDate: "1990-01-18" } as Student;

describe("dashboard", () => {
  it("soma o que entrou e saiu em cada mês", () => {
    const flow = monthlyFlow([{ ...fee, status: "paid", datePayment: "2026-12-05" }], [], today);

    expect(flow.map(({ key }) => key)).toEqual(["2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01"]);
    expect(flow[4]).toMatchObject({ label: "dez", income: 100, expense: 0 });
  });

  it("preenche os dias sem check-in", () => {
    expect(dailyCheckIns([{ date: today, checkIns: 3 }], today, 3).map(({ checkIns }) => checkIns)).toEqual([0, 0, 3]);
  });

  it("lista vencimentos e aniversários próximos", () => {
    expect(dueFees([fee, { ...fee, id: 2, dueDate: "2027-03-01" }], [student], today)).toMatchObject([{ id: 1, overdue: true, amount: 100 }]);
    expect(upcomingBirthdays([student, { ...student, id: 2, birthDate: "1990-06-01" }], today)).toMatchObject([{ studentId: 1, date: "2027-01-18", isToday: false }]);
  });
});
