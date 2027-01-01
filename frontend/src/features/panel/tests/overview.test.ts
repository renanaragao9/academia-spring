import { describe, expect, it } from "vitest";

import type { Assessment } from "@/features/assessment/types/assessmentTypes";
import { isAssessmentStatFilter } from "@/features/assessment/utils/assessmentDisplay";
import type { Expense } from "@/features/expense/types/expenseTypes";
import { isExpenseStatFilter } from "@/features/expense/utils/expenseDisplay";
import type { MonthlyFee } from "@/features/monthly-fee/types/monthlyFeeTypes";
import { isFeeStatFilter } from "@/features/monthly-fee/utils/monthlyFeeDisplay";
import { attentionItems, financeNumbers, hasOverview, overviewStats, studentNumbers, visibleShortcuts, type OverviewRecords } from "@/features/panel/utils/overview";
import type { Student } from "@/features/student/types/studentTypes";
import { isStudentStatFilter } from "@/features/student/utils/studentDisplay";
import type { TrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import { isSheetStatFilter } from "@/features/training-sheet/utils/trainingSheetDisplay";

const TODAY = "2027-01-15";

const student: Student = {
  id: 1, name: "Ana", code: "1", email: null, phone: null, imagePath: null, emergencyContactName: null, emergencyContactPhone: null, gender: null, goal: null,
  birthDate: "1990-01-20", entryDate: "2027-01-02", weight: null, height: null, isActive: true, createdAt: null, lastCheckInAt: "2027-01-15T07:30:00",
};
const fee: MonthlyFee = { id: 1, status: "pending", overdue: true, datePayment: null, startDate: "2026-12-10", endDate: "2027-01-09", dueDate: "2027-01-10", fullPayment: 120, discountPayment: 20, amountPaid: null, studentId: 1, paymentTypeId: 1, planTypeId: 1 };
const expense: Expense = { id: 1, type: "fixed", status: "pending", description: "Aluguel", dateMaturity: "2027-01-10", totalAmount: 900, datePayment: null, amountPaid: null, expenseTypeId: 1 };
const sheet: TrainingSheet = { id: 1, name: "ABC", startDate: null, endDate: "2027-01-10", isActive: true, studentId: 1 };
const assessment: Assessment = { id: 1, name: null, observations: null, startDate: null, endDate: "2027-01-10", isActive: true, studentId: 1 };

const records: OverviewRecords = {
  students: [student, { ...student, id: 2, birthDate: null, entryDate: "2025-01-01", lastCheckInAt: "2027-01-01T10:00:00" }, { ...student, id: 3, isActive: false, birthDate: "1990-05-01", entryDate: null, lastCheckInAt: null }],
  fees: [fee, { ...fee, id: 2, overdue: false, dueDate: "2027-01-22" }, { ...fee, id: 3, overdue: false, dueDate: "2027-01-23" }, { ...fee, id: 4, status: "paid", overdue: false, datePayment: "2027-01-05", amountPaid: 95 }],
  expenses: [expense, { ...expense, id: 2, dateMaturity: TODAY, totalAmount: 100 }, { ...expense, id: 3, status: "paid", datePayment: "2027-01-03", amountPaid: 50 }],
  sheets: [sheet, { ...sheet, id: 2, endDate: "2027-01-20" }, { ...sheet, id: 3, isActive: false }],
  assessments: [assessment, { ...assessment, id: 2, endDate: "2027-01-20" }, { ...assessment, id: 3, endDate: null }],
};
const empty: OverviewRecords = { students: [], fees: [], expenses: [], sheets: [], assessments: [] };
const hidden: OverviewRecords = { students: null, fees: null, expenses: null, sheets: null, assessments: null };

const clean = (text: string) => text.replace(/\u00a0/g, " ");

const FILTERS: Record<string, (value: string) => boolean> = {
  "/app/alunos": isStudentStatFilter,
  "/app/mensalidades": isFeeStatFilter,
  "/app/despesas": isExpenseStatFilter,
  "/app/fichas": isSheetStatFilter,
  "/app/avaliacoes": isAssessmentStatFilter,
};

describe("attentionItems", () => {
  it("lista o que atrasou antes do que vai vencer", () => {
    const items = attentionItems(overviewStats(records, TODAY), true);

    expect(items.map(({ label, count, tone }) => [label, count, tone])).toEqual([
      ["Mensalidades atrasadas", 1, "danger"],
      ["Despesas atrasadas", 1, "danger"],
      ["Fichas vencidas", 1, "danger"],
      ["Reavaliações atrasadas", 1, "danger"],
      ["Alunos sumidos", 1, "danger"],
      ["Mensalidades a vencer", 1, "warning"],
      ["Despesas a vencer", 1, "warning"],
      ["Fichas a vencer", 1, "warning"],
      ["Reavaliações próximas", 1, "warning"],
    ]);
  });

  it("soma o valor atrasado já com desconto", () => {
    const [fees, expenses] = attentionItems(overviewStats(records, TODAY), true);

    expect(clean(fees.hint)).toBe("R$ 100,00 a receber");
    expect(clean(expenses.hint)).toBe("R$ 900,00 a pagar");
  });

  it("fica vazia sem registros ou sem permissão", () => {
    expect(attentionItems(overviewStats(empty, TODAY), true)).toEqual([]);
    expect(attentionItems(overviewStats(hidden, TODAY), true)).toEqual([]);
  });

  it("mostra só as áreas liberadas", () => {
    const items = attentionItems(overviewStats({ ...hidden, students: records.students, sheets: records.sheets }, TODAY), false);

    expect(items.map(({ label }) => label)).toEqual(["Fichas vencidas", "Fichas a vencer"]);
  });
});

describe("financeNumbers", () => {
  it("separa o que entrou, o que falta receber e as despesas", () => {
    const numbers = financeNumbers(overviewStats(records, TODAY));

    expect(numbers.map(({ label, value, hint }) => [label, clean(value), hint])).toEqual([
      ["Recebido no mês", "R$ 95,00", "1 mensalidade paga"],
      ["A receber", "R$ 300,00", "3 mensalidades pendentes"],
      ["Pago no mês", "R$ 50,00", "1 despesa paga"],
      ["A pagar", "R$ 1.000,00", "2 despesas pendentes"],
    ]);
  });

  it("zera sem registros e some sem permissão", () => {
    expect(financeNumbers(overviewStats(empty, TODAY)).map(({ value }) => clean(value))).toEqual(["R$ 0,00", "R$ 0,00", "R$ 0,00", "R$ 0,00"]);
    expect(financeNumbers(overviewStats(hidden, TODAY))).toEqual([]);
    expect(financeNumbers(overviewStats({ ...hidden, expenses: [] }, TODAY)).map(({ label }) => label)).toEqual(["Pago no mês", "A pagar"]);
  });
});

describe("studentNumbers", () => {
  it("conta presentes, ativos, novos e aniversariantes", () => {
    expect(studentNumbers(overviewStats(records, TODAY), true).map(({ label, value, hint }) => [label, value, hint])).toEqual([
      ["Presentes hoje", "1", "Fizeram check-in"],
      ["Ativos", "2", "de 3 alunos"],
      ["Novos no mês", "1", "Entraram neste mês"],
      ["Aniversariantes", "1", "Neste mês"],
    ]);
  });

  it("esconde presença sem permissão de check-in e tudo sem permissão de alunos", () => {
    expect(studentNumbers(overviewStats(records, TODAY), false).map(({ label }) => label)).not.toContain("Presentes hoje");
    expect(studentNumbers(overviewStats(hidden, TODAY), true)).toEqual([]);
  });
});

describe("links da visão geral", () => {
  it("só usam filtros que as telas aceitam e não se repetem na mesma lista", () => {
    const stats = overviewStats(records, TODAY);
    const lists = [attentionItems(stats, true), [...financeNumbers(stats), ...studentNumbers(stats, true)]].map((items) => items.map(({ href }) => href));

    for (const hrefs of lists) expect(new Set(hrefs).size).toBe(hrefs.length);
    for (const href of lists.flat()) {
      const [path, query] = href.split("?");
      expect(FILTERS[path](new URLSearchParams(query).get("filtro") ?? ""), href).toBe(true);
    }
  });
});

describe("visibleShortcuts", () => {
  const all = ["students.create", "monthly-fees.create", "training-sheets.create", "assessments.create", "expenses.create", "chat.view"];

  it("mostra só os atalhos permitidos", () => {
    expect(visibleShortcuts(all, true)).toHaveLength(6);
    expect(visibleShortcuts(["students.view", "students.create"], true).map(({ label }) => label)).toEqual(["Novo aluno"]);
    expect(visibleShortcuts([], true)).toEqual([]);
  });

  it("esconde o chat de quem não tem academia", () => {
    expect(visibleShortcuts(all, false).map(({ label }) => label)).not.toContain("Chat");
  });
});

describe("hasOverview", () => {
  it("depende de ver ao menos uma área do resumo", () => {
    expect(hasOverview(["assessments.view"])).toBe(true);
    expect(hasOverview(["students.create", "chat.view"])).toBe(false);
  });
});
