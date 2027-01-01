import type { FullAssessment, MeasureValue, Option } from "@/features/assessment/types/assessmentTypes";
import type { MonthlyFee } from "@/features/monthly-fee/types/monthlyFeeTypes";
import type { TrainingSheet } from "@/features/training-sheet/types/trainingSheetTypes";
import { daysBetween } from "@/lib/dates";

export type Tone = "good" | "warning" | "critical" | "neutral";

export interface Situation {
  tone: Tone;
  title: string;
  detail: string;
}

export interface MeasurePoint {
  date: string;
  value: number;
}

export interface MeasureSeries {
  id: number;
  name: string;
  unit: string;
  points: MeasurePoint[];
}

const SHEET_WARNING_DAYS = 15;

const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

const days = (count: number) => `${count} ${count === 1 ? "dia" : "dias"}`;

export const shortDate = (iso: string) => iso.split("-").reverse().join("/");

export function ageInYears(birthDate: string | null, today: string): number | null {
  if (!birthDate || birthDate > today) return null;
  const years = Number(today.slice(0, 4)) - Number(birthDate.slice(0, 4));

  return today.slice(5) < birthDate.slice(5) ? years - 1 : years;
}

export function birthdayStatus(birthDate: string | null, today: string): "today" | "month" | null {
  if (!birthDate) return null;
  if (birthDate.slice(5) === today.slice(5)) return "today";

  return birthDate.slice(5, 7) === today.slice(5, 7) ? "month" : null;
}

export function feeSituation(fees: readonly MonthlyFee[], today: string): Situation {
  const valid = fees.filter((fee) => fee.status !== "canceled");
  const open = valid.filter((fee) => fee.status === "pending").sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const late = open.filter((fee) => fee.dueDate < today);

  if (late.length > 0) {
    const total = late.reduce((sum, fee) => sum + fee.fullPayment - (fee.discountPayment ?? 0), 0);

    return { tone: "critical", title: `Atrasado há ${days(daysBetween(late[0].dueDate, today))}`, detail: `${money(total)} · venceu em ${shortDate(late[0].dueDate)}` };
  }

  if (open.length > 0) {
    const next = open[0];

    return { tone: "good", title: "Em dia", detail: `${money(next.fullPayment - (next.discountPayment ?? 0))} vence em ${shortDate(next.dueDate)}` };
  }

  return valid.length > 0
    ? { tone: "good", title: "Em dia", detail: "Nenhuma mensalidade em aberto" }
    : { tone: "neutral", title: "Sem mensalidade", detail: "Nada lançado para este aluno" };
}

export function sheetSituation(sheets: readonly TrainingSheet[], today: string): Situation {
  const active = sheets.filter((sheet) => sheet.isActive);
  const current = active.filter((sheet) => !sheet.endDate || sheet.endDate >= today);

  if (current.length > 0) {
    const sheet = current.reduce((best, item) => ((item.endDate ?? "9999") > (best.endDate ?? "9999") ? item : best));
    if (!sheet.endDate) return { tone: "good", title: "Ficha ativa", detail: `${sheet.name} · sem data de término` };

    const left = daysBetween(today, sheet.endDate);
    const title = left === 0 ? "Ficha vence hoje" : `Ficha vence em ${days(left)}`;

    return { tone: left <= SHEET_WARNING_DAYS ? "warning" : "good", title, detail: `${sheet.name} · até ${shortDate(sheet.endDate)}` };
  }

  const expired = active.map((sheet) => sheet.endDate ?? "").sort().at(-1);

  return expired
    ? { tone: "critical", title: `Ficha vencida há ${days(daysBetween(expired, today))}`, detail: `Terminou em ${shortDate(expired)}` }
    : { tone: "warning", title: "Sem ficha ativa", detail: "Monte uma ficha para este aluno" };
}

export function whatsappUrl(phone: string | null, message: string): string | null {
  const digits = (phone ?? "").replace(/\D/g, "");
  if (digits.length < 10) return null;
  const international = digits.length > 11 ? digits : `55${digits}`;

  return `https://wa.me/${international}?text=${encodeURIComponent(message)}`;
}

export const formatMeasure = (value: number, unit: string) => `${value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}${unit ? ` ${unit}` : ""}`;

const measureName = (types: readonly Option[], id: number) => types.find((type) => type.id === id)?.name ?? "Medida";

export function assessmentMeasures(assessments: readonly FullAssessment[], types: readonly Option[]): Record<number, MeasureValue[]> {
  return Object.fromEntries(
    assessments.map(({ assessment, items }) => [
      assessment.id,
      [...items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((item) => ({ id: item.id, name: measureName(types, item.measurementTypeId), value: formatMeasure(item.value, item.unit ?? "") })),
    ]),
  );
}

export function measureSeries(assessments: readonly FullAssessment[], types: readonly Option[]): MeasureSeries[] {
  const series = new Map<string, MeasureSeries>();
  const dated = assessments
    .flatMap((full) => (full.assessment.startDate ? [{ date: full.assessment.startDate, items: full.items }] : []))
    .sort((a, b) => a.date.localeCompare(b.date));

  for (const { date, items } of dated) {
    for (const item of items) {
      const unit = item.unit ?? "";
      const key = `${item.measurementTypeId}|${unit}`;
      const current = series.get(key) ?? { id: item.measurementTypeId, name: measureName(types, item.measurementTypeId), unit, points: [] };
      current.points.push({ date, value: item.value });
      series.set(key, current);
    }
  }

  return [...series.values()].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export const ABSENT_DAYS = 14;

export function daysAway(lastCheckInAt: string | null, today: string): number | null {
  return lastCheckInAt ? daysBetween(lastCheckInAt.slice(0, 10), today) : null;
}

export function attendance(checkIns: readonly { createdAt: string }[], today: string): Situation {
  const dates = checkIns.map((checkIn) => checkIn.createdAt.slice(0, 10)).sort();
  const last = dates.at(-1);
  if (!last) return { tone: "neutral", title: "Sem check-in", detail: "Nenhuma presença registrada" };

  const away = daysBetween(last, today);
  const recent = dates.filter((date) => daysBetween(date, today) < 30).length;
  const detail = `${recent} ${recent === 1 ? "presença" : "presenças"} nos últimos 30 dias`;

  if (away === 0) return { tone: "good", title: "Presente hoje", detail };

  return { tone: away >= ABSENT_DAYS ? "critical" : "good", title: `Última visita há ${days(away)}`, detail };
}
