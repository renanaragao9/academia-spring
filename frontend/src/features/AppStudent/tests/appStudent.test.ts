import { describe, expect, it } from "vitest";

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
});
