import { ABSENT_DAYS, daysAway } from "@/features/student/utils/studentInsights";
import type { Student, StudentFormValues } from "@/features/student/types/studentTypes";

export function formatStudentDate(iso: string | null): string {
  if (!iso) return "-";
  const [year, month, day] = iso.slice(0, 10).split("-");

  return `${day}/${month}/${year}`;
}

export function studentToForm(student: Student): StudentFormValues {
  return {
    name: student.name,
    code: student.code,
    email: student.email ?? "",
    phone: student.phone ?? "",
    emergencyContactName: student.emergencyContactName ?? "",
    emergencyContactPhone: student.emergencyContactPhone ?? "",
    gender: student.gender ?? "",
    goal: student.goal ?? "",
    birthDate: student.birthDate ?? "",
    entryDate: student.entryDate ?? "",
    weight: student.weight === null ? "" : String(student.weight).replace(".", ","),
    height: student.height === null ? "" : String(student.height).replace(".", ","),
    password: "",
    isActive: student.isActive,
  };
}

export function filterStudents(students: readonly Student[], search: string): Student[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...students];

  return students.filter((student) => [student.name, student.code, student.email ?? ""].some((value) => value.toLowerCase().includes(term)));
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export function bodyMassIndex(weight: number | null, height: number | null): string | null {
  if (!weight || !height) return null;
  const meters = height > 3 ? height / 100 : height;

  return (weight / (meters * meters)).toFixed(1).replace(".", ",");
}

export type StudentStatFilter = "ativos" | "inativos" | "novos-mes" | "aniversariantes" | "sem-contato" | "sem-medidas" | "sumidos" | "presentes-hoje";

export const isStudentStatFilter = (value: string): value is StudentStatFilter => ["ativos", "inativos", "novos-mes", "aniversariantes", "sem-contato", "sem-medidas", "sumidos", "presentes-hoje"].includes(value);

export function matchesStudentStat(student: Student, filter: StudentStatFilter, today: string): boolean {
  switch (filter) {
    case "ativos":
      return student.isActive;
    case "inativos":
      return !student.isActive;
    case "novos-mes":
      return Boolean(student.entryDate?.startsWith(today.slice(0, 7)));
    case "aniversariantes":
      return student.birthDate?.slice(5, 7) === today.slice(5, 7);
    case "sem-contato":
      return !student.phone && !student.email;
    case "sem-medidas":
      return student.weight === null || student.height === null;
    case "sumidos":
      return student.isActive && (daysAway(student.lastCheckInAt, today) ?? 0) >= ABSENT_DAYS;
    case "presentes-hoje":
      return daysAway(student.lastCheckInAt, today) === 0;
  }
}

export interface StudentStats {
  total: number;
  active: number;
  inactive: number;
  newThisMonth: number;
  birthdays: number;
  noContact: number;
  noMeasures: number;
  absent: number;
  presentToday: number;
}

export function studentStats(students: readonly Student[], today: string): StudentStats {
  const count = (filter: StudentStatFilter) => students.filter((student) => matchesStudentStat(student, filter, today)).length;

  return { total: students.length, active: count("ativos"), inactive: count("inativos"), newThisMonth: count("novos-mes"), birthdays: count("aniversariantes"), noContact: count("sem-contato"), noMeasures: count("sem-medidas"), absent: count("sumidos"), presentToday: count("presentes-hoje") };
}
