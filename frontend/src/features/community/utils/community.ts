import type { CommunityAuthor, CommunityCompany } from "@/features/community/types/communityTypes";
import { addDaysIso, daysBetween } from "@/lib/dates";
import { plural } from "@/lib/plural";

export const MAX_POST = 2000;
export const MAX_COMMENT = 1000;

const COLLAPSE_CHARS = 280;
const COLLAPSE_LINES = 6;

export function dayLabel(day: string, today: string): string {
  if (day === today) return "Hoje";

  return day === addDaysIso(today, -1) ? "Ontem" : day.split("-").reverse().join("/");
}

export function stampLabel(createdAt: string, today: string): string {
  return `${dayLabel(createdAt.slice(0, 10), today)} às ${createdAt.slice(11, 16)}`;
}

export function authorIdentity(author: CommunityAuthor, company: CommunityCompany): { name: string; imagePath: string | null } {
  return author.staff ? company : { name: author.name ?? "Aluno", imagePath: author.imagePath };
}

export function isLongText(content: string): boolean {
  return content.length > COLLAPSE_CHARS || content.split("\n").length > COLLAPSE_LINES;
}

export function upcomingLabel(date: string, today: string): string {
  const days = daysBetween(today, date);
  if (days === 0) return "Hoje";

  return days === 1 ? "Amanhã" : date.slice(5).split("-").reverse().join("/");
}

export function arrivalLabel(date: string, today: string): string {
  const days = daysBetween(date, today);
  if (days === 0) return "Hoje";

  return days === 1 ? "Ontem" : `Há ${days} dias`;
}

function monthsBetween(from: string, to: string): number {
  const [fromYear, fromMonth, fromDay] = from.split("-").map(Number);
  const [toYear, toMonth, toDay] = to.split("-").map(Number);
  const lastDay = new Date(Date.UTC(toYear, toMonth, 0)).getUTCDate();

  return (toYear - fromYear) * 12 + toMonth - fromMonth - (toDay < Math.min(fromDay, lastDay) ? 1 : 0);
}

export function tenureLabel(since: string, today: string): string {
  const total = monthsBetween(since, today);
  if (total < 1) return "Menos de 1 mês";
  const years = Math.floor(total / 12);
  const months = total % 12;

  return [years > 0 && plural(years, "ano"), months > 0 && plural(months, "mês", "meses")].filter(Boolean).join(" e ");
}

export function completesYear(since: string, today: string): boolean {
  const total = monthsBetween(since, today);

  return total > 0 && total % 12 === 0 && monthsBetween(since, addDaysIso(today, -1)) < total;
}

export function excerpt(content: string, limit = 60): string {
  const text = content.replace(/\s+/g, " ").trim();

  return text.length > limit ? `${text.slice(0, limit).trimEnd()}...` : text;
}
