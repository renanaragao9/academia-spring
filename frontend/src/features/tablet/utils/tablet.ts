import type { DoneSeries, TabletAssessment, TabletExercise, TabletMeasure, TabletPlan } from "@/features/tablet/types/tabletTypes";
import { addDaysIso, daysBetween, isIsoDate } from "@/lib/dates";
import { onlyDigits } from "@/lib/masks";
import { formatDecimal } from "@/lib/numbers";
import { plural } from "@/lib/plural";

export const TABLET_BFF = "/totem/bff";

export const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

export const firstName = (name: string) => name.trim().split(/\s+/)[0];

export function greeting(hour: number): string {
  if (hour >= 5 && hour < 12) return "Bom dia";

  return hour >= 12 && hour < 18 ? "Boa tarde" : "Boa noite";
}

export const longDate = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export function maskBirthDate(value: string): string {
  const digits = onlyDigits(value).slice(0, 8);

  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

export function birthDateParts(value: string): { label: string; size: number; digits: string; isActive: boolean }[] {
  const digits = onlyDigits(value);
  const parts = [
    { label: "Dia", size: 2, start: 0 },
    { label: "Mês", size: 2, start: 2 },
    { label: "Ano", size: 4, start: 4 },
  ];

  return parts.map(({ label, size, start }) => ({ label, size, digits: digits.slice(start, start + size), isActive: digits.length >= start && digits.length < start + size }));
}

export function displayCode(code: string): string {
  const value = code.trim().toUpperCase();

  return /^(\d{1,5}|\d{7,})$/.test(value) ? `AL${String(Number(value)).padStart(3, "0")}` : value;
}

export function birthDateToIso(value: string): string | null {
  const digits = onlyDigits(value);
  if (digits.length !== 8) return null;
  const iso = `${digits.slice(4)}-${digits.slice(2, 4)}-${digits.slice(0, 2)}`;

  return isIsoDate(iso) ? iso : null;
}

const checkInDates = (checkIns: readonly string[]) => new Set(checkIns.map((checkIn) => checkIn.slice(0, 10)));

export function weekStart(iso: string): string {
  const weekday = new Date(`${iso}T00:00:00Z`).getUTCDay();

  return addDaysIso(iso, -((weekday + 6) % 7));
}

export function trainingWeeks(checkIns: readonly string[], today: string, weeks: number) {
  const dates = checkInDates(checkIns);
  const start = addDaysIso(weekStart(today), (1 - weeks) * 7);

  return Array.from({ length: weeks * 7 }, (_, index) => {
    const date = addDaysIso(start, index);

    return { label: WEEKDAYS[index % 7], date, isDone: dates.has(date), isToday: date === today, isFuture: date > today };
  });
}

export const weekDays = (checkIns: readonly string[], today: string) => trainingWeeks(checkIns, today, 1);

export function lastVisitLabel(checkIns: readonly string[], today: string): string {
  const last = [...checkInDates(checkIns)].sort().at(-1);
  if (!last) return "Nenhum ainda";
  const days = daysBetween(last, today);
  if (days <= 0) return "Hoje";

  return days === 1 ? "Ontem" : `Há ${days} dias`;
}

export function weekStreak(checkIns: readonly string[], today: string): number {
  const weeks = new Set([...checkInDates(checkIns)].map(weekStart));
  let start = weekStart(today);
  if (!weeks.has(start)) start = addDaysIso(start, -7);

  let streak = 0;
  while (weeks.has(start)) {
    streak++;
    start = addDaysIso(start, -7);
  }

  return streak;
}

export function recentVisits(checkIns: readonly string[], today: string): number {
  return [...checkInDates(checkIns)].filter((date) => daysBetween(date, today) < 30).length;
}

export function checkInTime(checkIns: readonly string[], today: string): string | null {
  return checkIns.find((checkIn) => checkIn.startsWith(today))?.slice(11, 16) ?? null;
}

export function encouragement(visits: number, streak: number): string {
  if (visits === 0) return "Faça seu check-in para começar a marcar seus treinos.";
  if (streak > 1) return `Você treina toda semana há ${streak} semanas. Continue assim!`;

  return "Cada treino conta. Continue assim!";
}

export function measureChange(measure: TabletMeasure, previous: TabletAssessment | undefined): number | null {
  const before = previous?.measures.find((item) => item.measurementTypeId === measure.measurementTypeId && item.unit === measure.unit);

  return before ? Math.round((measure.value - before.value) * 100) / 100 : null;
}

export function planProgress(plan: Pick<TabletPlan, "startDate" | "endDate">, today: string): { percent: number; label: string } {
  const total = Math.max(1, daysBetween(plan.startDate, plan.endDate));
  const left = daysBetween(today, plan.endDate);
  const percent = Math.min(100, Math.max(0, Math.round(((total - left) / total) * 100)));
  if (left < 0) return { percent, label: "Plano encerrado" };

  return { percent, label: left === 0 ? "Termina hoje" : `${left === 1 ? "Falta" : "Faltam"} ${plural(left, "dia")}` };
}

export function changeLabel(change: number, unit: string | null): string {
  if (change === 0) return "Igual à anterior";

  return `${formatDecimal(Math.abs(change))}${unit ? ` ${unit}` : ""} a ${change > 0 ? "mais" : "menos"}`;
}

export function centerSquare(width: number, height: number): { x: number; y: number; side: number } {
  const side = Math.min(width, height);

  return { x: Math.round((width - side) / 2), y: Math.round((height - side) / 2), side };
}

export const seriesCount = (exercise: Pick<TabletExercise, "series">) => Math.max(1, exercise.series);

export const isExerciseDone = (exercise: Pick<TabletExercise, "id" | "series">, done: DoneSeries) => (done[exercise.id] ?? 0) >= seriesCount(exercise);

export function formatRest(seconds: number): string {
  const minutes = Math.floor(seconds / 60);

  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}
