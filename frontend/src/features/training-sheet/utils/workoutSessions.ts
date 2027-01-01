export interface WorkoutLog {
  id: number;
  type: "START" | "SERIES" | "UNDO" | "REST_SKIP" | "PAUSE";
  source: "APP" | "TOTEM";
  divisionId: number;
  sheet: string;
  division: string;
  exerciseId: number | null;
  exercise: string | null;
  doneSeries: number | null;
  totalSeries: number | null;
  repetitions: string | null;
  load: number | null;
  restSeconds: number | null;
  at: string;
}

export interface SessionExercise {
  id: number;
  name: string;
  done: number;
  total: number;
  repetitions: string;
  load: number | null;
}

export interface WorkoutSession {
  key: string;
  sheet: string;
  division: string;
  sources: WorkoutLog["source"][];
  startedAt: string;
  endedAt: string;
  series: number;
  totalRepetitions: number;
  pauses: number;
  restSkips: number;
  exercises: SessionExercise[];
  logs: WorkoutLog[];
}

function toSession(key: string, logs: WorkoutLog[]): WorkoutSession {
  const exercises = new Map<number, SessionExercise>();
  for (const log of logs) {
    if ((log.type !== "SERIES" && log.type !== "UNDO") || log.exerciseId === null) continue;
    exercises.set(log.exerciseId, { id: log.exerciseId, name: log.exercise ?? "Exercício removido", done: log.doneSeries ?? 0, total: log.totalSeries ?? 0, repetitions: log.repetitions ?? "-", load: log.load });
  }
  const list = [...exercises.values()];

  return {
    key,
    sheet: logs[0].sheet,
    division: logs[0].division,
    sources: [...new Set(logs.map(({ source }) => source))],
    startedAt: logs[0].at,
    endedAt: logs[logs.length - 1].at,
    series: list.reduce((sum, { done }) => sum + done, 0),
    totalRepetitions: list.reduce((sum, { done, repetitions }) => sum + done * (Number.parseInt(repetitions, 10) || 0), 0),
    pauses: logs.filter(({ type }) => type === "PAUSE").length,
    restSkips: logs.filter(({ type }) => type === "REST_SKIP").length,
    exercises: list,
    logs,
  };
}

export function workoutSessions(logs: readonly WorkoutLog[]): WorkoutSession[] {
  const groups = new Map<string, WorkoutLog[]>();
  for (const log of [...logs].sort((a, b) => a.at.localeCompare(b.at) || a.id - b.id)) {
    const key = `${log.at.slice(0, 10)}-${log.divisionId}`;
    groups.set(key, [...(groups.get(key) ?? []), log]);
  }

  return [...groups].map(([key, group]) => toSession(key, group)).sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function logDescription({ type, exercise, doneSeries, totalSeries, restSeconds }: WorkoutLog): string {
  if (type === "START") return "Iniciou o treino";
  if (type === "PAUSE") return "Saiu do treino sem terminar";
  const name = exercise ?? "Exercício removido";
  if (type === "REST_SKIP") return `Pulou o descanso em ${name}${restSeconds ? `, faltando ${restSeconds} s` : ""}`;

  return `${type === "UNDO" ? "Desmarcou série" : "Fez série"} em ${name} (${doneSeries ?? 0} de ${totalSeries ?? 0})`;
}
