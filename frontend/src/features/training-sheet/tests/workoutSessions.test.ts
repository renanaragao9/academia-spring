import { describe, expect, it } from "vitest";

import { logDescription, workoutSessions, type WorkoutLog } from "@/features/training-sheet/utils/workoutSessions";

const log = (id: number, type: WorkoutLog["type"], at: string, extra: Partial<WorkoutLog> = {}): WorkoutLog => ({
  id,
  type,
  source: "APP",
  divisionId: 1,
  sheet: "Ficha",
  division: "Treino A",
  exerciseId: 5,
  exercise: "Supino",
  doneSeries: null,
  totalSeries: 3,
  repetitions: "8-10",
  load: 20,
  restSeconds: null,
  at,
  ...extra,
});

describe("workoutSessions", () => {
  it("junta os registros por dia e divisão e usa o último estado de cada exercício", () => {
    const [latest, first] = workoutSessions([
      log(4, "UNDO", "2027-01-02T10:05:00", { doneSeries: 1 }),
      log(3, "SERIES", "2027-01-02T10:02:00", { doneSeries: 2 }),
      log(2, "PAUSE", "2027-01-02T10:01:00", { exerciseId: null }),
      log(1, "SERIES", "2027-01-01T09:00:00", { doneSeries: 3 }),
    ]);

    expect([latest.series, latest.totalRepetitions, latest.pauses, latest.startedAt]).toEqual([1, 8, 1, "2027-01-02T10:01:00"]);
    expect([first.series, first.exercises[0].name]).toEqual([3, "Supino"]);
  });

  it("descreve cada passo", () => {
    expect(logDescription(log(1, "SERIES", "x", { doneSeries: 2 }))).toBe("Fez série em Supino (2 de 3)");
    expect(logDescription(log(2, "REST_SKIP", "x", { restSeconds: 20 }))).toBe("Pulou o descanso em Supino, faltando 20 s");
  });
});
