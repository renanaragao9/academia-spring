import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createStudentTracker } from "@/features/usage/services/studentTracker";

const sent: { type: string }[] = [];

describe("studentTracker", () => {
  beforeEach(() => {
    sent.length = 0;
    vi.stubGlobal("fetch", async (_url: string, init: RequestInit) => {
      sent.push(...JSON.parse(String(init.body)).workout);

      return new Response(null, { status: 204 });
    });
  });

  afterEach(() => vi.unstubAllGlobals());

  const change = { divisionId: 1, exerciseId: 2, previous: 0, next: 1, isFirst: true, isFinished: false };

  it("marca o início, a série e a pausa uma única vez", () => {
    const tracker = createStudentTracker("/x");
    tracker.series(change);
    tracker.pause();
    tracker.pause();

    expect(sent.map(({ type }) => type)).toEqual(["START", "SERIES", "PAUSE"]);
  });

  it("não marca pausa depois do treino concluído", () => {
    const tracker = createStudentTracker("/x");
    tracker.series({ ...change, previous: 2, next: 1, isFirst: false, isFinished: true });
    tracker.pause();

    expect(sent.map(({ type }) => type)).toEqual(["UNDO"]);
  });
});
