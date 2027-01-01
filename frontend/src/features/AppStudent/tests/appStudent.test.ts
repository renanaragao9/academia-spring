import { describe, expect, it } from "vitest";

import { paymentTotals } from "@/features/AppStudent/utils/paymentTotals";
import { restLeft } from "@/features/AppStudent/utils/useRestTimer";
import { readProgress } from "@/features/AppStudent/utils/workoutProgress";

const today = "2026-12-31";

describe("AppStudent", () => {
  it("guarda as séries feitas só durante o dia", () => {
    const saved = JSON.stringify({ date: today, done: { 7: 2 } });

    expect(readProgress(saved, today)).toEqual({ 7: 2 });
    expect(readProgress(saved, "2027-01-01")).toEqual({});
  });

  it("ignora progresso ausente ou estragado", () => {
    expect([null, "", "{", "null", "[]"].map((raw) => readProgress(raw, today))).toEqual([{}, {}, {}, {}, {}]);
  });

  it("conta o descanso pelo relógio, mesmo com a tela apagada", () => {
    expect([restLeft(45_000, 0), restLeft(45_000, 44_100), restLeft(45_000, 90_000)]).toEqual([45, 1, 0]);
  });

  it("soma o que foi pago e o que está em aberto", () => {
    const base = { id: 1, planName: "Mensal", paymentTypeName: "Pix", startDate: today, endDate: today, dueDate: today, datePayment: null, amount: 100, status: "pending", overdue: false };

    expect(paymentTotals([{ ...base, status: "paid" }, { ...base, dueDate: "2027-02-01" }, { ...base, dueDate: "2026-12-01", overdue: true }])).toEqual({ paidCount: 1, paidAmount: 100, openAmount: 200, nextDueDate: "2026-12-01", hasOverdue: true });
  });
});
