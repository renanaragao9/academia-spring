import { APP_STUDENT_BFF } from "@/features/AppStudent/utils/appStudentPaths";
import { TABLET_BFF } from "@/features/tablet/utils/tablet";

export interface StudentEvent {
  type: "VIEW" | "CLICK" | "TIME";
  screen: string;
  label?: string;
  seconds: number;
}

export interface WorkoutLog {
  type: "START" | "SERIES" | "UNDO" | "REST_SKIP" | "PAUSE";
  divisionId: number;
  exerciseId?: number;
  doneSeries?: number;
  restSeconds?: number;
}

export interface SeriesChange {
  divisionId: number;
  exerciseId: number;
  previous: number;
  next: number;
  isFirst: boolean;
  isFinished: boolean;
}

const MAX_BATCH = 100;

export function createStudentTracker(base: string) {
  const events: StudentEvent[] = [];
  const workout: WorkoutLog[] = [];
  let pending: number | null = null;

  async function flush(): Promise<void> {
    if (events.length === 0 && workout.length === 0) return;
    const body = JSON.stringify({ events: events.splice(0, MAX_BATCH), workout: workout.splice(0, MAX_BATCH) });

    await fetch(`${base}/events`, { method: "POST", headers: { "Content-Type": "application/json" }, body, credentials: "same-origin", keepalive: true }).catch(() => undefined);
  }

  function log(...entries: WorkoutLog[]): void {
    workout.push(...entries);
    void flush();
  }

  return {
    flush,
    event: (event: StudentEvent) => {
      events.push(event);
    },
    start: (divisionId: number) => log({ type: "START", divisionId }),
    series: ({ divisionId, exerciseId, previous, next, isFirst, isFinished }: SeriesChange) => {
      pending = isFinished ? null : divisionId;
      const entry: WorkoutLog = { type: next > previous ? "SERIES" : "UNDO", divisionId, exerciseId, doneSeries: next };
      if (isFirst && next > previous) log({ type: "START", divisionId }, entry);
      else log(entry);
    },
    skipRest: (divisionId: number, exerciseId: number, restSeconds: number) => log({ type: "REST_SKIP", divisionId, exerciseId, restSeconds }),
    pause: () => {
      if (pending === null) return;
      const divisionId = pending;
      pending = null;
      log({ type: "PAUSE", divisionId });
    },
  };
}

export type StudentTracker = ReturnType<typeof createStudentTracker>;

export const appStudentTracker = createStudentTracker(APP_STUDENT_BFF);

export const tabletTracker = createStudentTracker(TABLET_BFF);
