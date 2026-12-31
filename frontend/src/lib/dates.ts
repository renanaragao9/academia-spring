const BR_DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export function brToIso(value: string | null): string {
  const match = value ? BR_DATE.exec(value) : null;
  return match ? `${match[3]}-${match[2]}-${match[1]}` : "";
}

export function todayIso(now: Date): string {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

const BRAZIL_DATE = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });

export function brazilTodayIso(now: Date): string {
  return BRAZIL_DATE.format(now);
}

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

export function daysBetween(fromIso: string, toIso: string): number {
  const from = Date.parse(`${fromIso}T00:00:00Z`);
  const to = Date.parse(`${toIso}T00:00:00Z`);
  return Math.round((to - from) / 86_400_000);
}

export function addDaysIso(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
}

const isoToBr = (iso: string) => iso.split("-").reverse().join("/");

export function formatPeriod(start: string | null, end: string | null): string {
  if (start && end) return `${isoToBr(start)} a ${isoToBr(end)}`;
  if (start) return `A partir de ${isoToBr(start)}`;
  return end ? `Até ${isoToBr(end)}` : "-";
}
