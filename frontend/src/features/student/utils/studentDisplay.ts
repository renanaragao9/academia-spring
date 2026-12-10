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
    gender: student.gender ?? "",
    birthDate: student.birthDate ?? "",
    entryDate: student.entryDate ?? "",
    weight: student.weight === null ? "" : String(student.weight),
    height: student.height === null ? "" : String(student.height),
    password: "",
    isActive: student.isActive,
  };
}

export function filterStudents(students: readonly Student[], search: string): Student[] {
  const term = search.trim().toLowerCase();
  if (!term) return [...students];

  return students.filter((student) => [student.name, student.code, student.email ?? ""].some((value) => value.toLowerCase().includes(term)));
}
